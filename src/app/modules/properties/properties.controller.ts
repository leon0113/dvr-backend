import { Request, Response } from 'express';
import axios from 'axios';
import { asyncHandler } from '../../../helpers/asyncHandler';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const AMPRE_BASE = 'https://query.ampre.ca/odata';
const PLACEHOLDER_IMAGE_URL = 'https://placehold.co/800x600?text=No+Image';

// AMPRE gives us three separate tokens (enforced server-side by `jti`):
//   IDX — active listings only, used for the public site.
//   DLA — DVR brokerage's own listings, used for the Featured section.
//   VOW — full access incl. sold/closed, used only for history lookups (gated by login).
type FeedKind = 'idx' | 'dla' | 'vow';
const tokenFor = (kind: FeedKind): string | undefined => {
  switch (kind) {
    case 'idx':
      return process.env.AMPRE_TOKEN_IDX || process.env.AMPRE_TOKEN;
    case 'dla':
      return process.env.AMPRE_TOKEN_DLA || process.env.AMPRE_TOKEN_DVR || process.env.AMPRE_TOKEN;
    case 'vow':
      return process.env.AMPRE_TOKEN_VOW || process.env.AMPRE_TOKEN;
  }
};

const LIST_SELECT = [
  'ListingKey', 'ListingId', 'ListPrice', 'UnparsedAddress', 'City',
  'StateOrProvince', 'CountyOrParish',
  'BedroomsTotal', 'BathroomsTotalInteger', 'BuildingAreaTotal',
  'PropertyType', 'PropertySubType', 'MlsStatus', 'StandardStatus',
  'TransactionType', 'ListingContractDate', 'OriginalEntryTimestamp',
  'ListOfficeName',
].join(',');

const LISTING_TYPE_TO_PROPERTY_TYPE_KEYWORDS: Record<string, string[]> = {
  residential: ['Residential'],
  condo: ['Condo'],
  commercial: ['Commercial'],
  'open-houses': ['Open House', 'Open Houses'],
  'pre-construction': ['Pre-Construction', 'Pre Construction', 'Preconstruction'],
};

interface RawProperty {
  ListingKey: string;
  [key: string]: unknown;
  ImageURL?: string | null;
  UnparsedAddress?: string | null;
  StandardStatus?: string | null;
  requiresLogin?: boolean;
}

interface ODataResponse<T> {
  value?: T[];
  '@odata.nextLink'?: string;
}

// AMPRE paginates with explicit $skip/$top (it does NOT return @odata.nextLink
// and silently caps each response at 100 rows by default, 10,000 maximum).
const fetchAllODataPages = async <T>(
  baseUrl: string,
  headers: Record<string, string>,
  timeout = 15000,
  pageSize = 1000,
  maxRecords = 5000,
): Promise<T[]> => {
  const sep = baseUrl.includes('?') ? '&' : '?';
  const items: T[] = [];

  while (items.length < maxRecords) {
    const remaining = maxRecords - items.length;
    const top = Math.min(pageSize, remaining);
    const pageUrl = `${baseUrl}${sep}$top=${top}&$skip=${items.length}`;
    const pageRes = await axios.get(pageUrl, { headers, timeout });
    const rows = (pageRes.data as ODataResponse<T>).value ?? [];
    items.push(...rows);
    if (rows.length < top) break;
  }

  return items;
};

const normalizeMediaUrl = (url: string): string => {
  try {
    const parsed = new URL(url);
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString().toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
};

// For a batch of (address, current-listing-key) pairs, query the VOW feed and
// return the set of addresses that have at least one OTHER listing on record
// (i.e. a prior or concurrent listing at the same address). These are the
// listings we gate behind login so users can see the full history.
const findAddressesWithHistory = async (
  pairs: Array<{ address: string; listingKey: string }>,
): Promise<Set<string>> => {
  const vowToken = tokenFor('vow');
  if (!vowToken || pairs.length === 0) return new Set();

  const vowHeaders = {
    Authorization: `Bearer ${vowToken}`,
    Accept: 'application/json',
  };
  const withHistory = new Set<string>();

  // Chunk to keep the URL under typical limits — 25 addresses per request is safe.
  const chunkSize = 25;
  for (let i = 0; i < pairs.length; i += chunkSize) {
    const chunk = pairs.slice(i, i + chunkSize);
    const addrList = chunk
      .map((p) => `'${p.address.replace(/'/g, "''")}'`)
      .join(',');
    const url =
      `${AMPRE_BASE}/Property` +
      `?$filter=${encodeURIComponent(`UnparsedAddress in (${addrList})`)}` +
      `&$select=ListingKey,UnparsedAddress` +
      `&$top=500`;

    try {
      const vowRes = await axios.get(url, { headers: vowHeaders, timeout: 10000 });
      const rows = ((vowRes.data as ODataResponse<{ ListingKey: string; UnparsedAddress: string }>)
        .value ?? []);

      const keysByAddr = new Map<string, Set<string>>();
      for (const row of rows) {
        if (!row.UnparsedAddress || !row.ListingKey) continue;
        let set = keysByAddr.get(row.UnparsedAddress);
        if (!set) {
          set = new Set();
          keysByAddr.set(row.UnparsedAddress, set);
        }
        set.add(row.ListingKey);
      }

      for (const pair of chunk) {
        const keys = keysByAddr.get(pair.address);
        // History exists if VOW knows of a second listing at this address.
        if (keys && (keys.size > 1 || (keys.size === 1 && !keys.has(pair.listingKey)))) {
          withHistory.add(pair.listingKey);
        }
      }
    } catch {
      // VOW lookup failures shouldn't break the public list — fail open.
    }
  }

  return withHistory;
};

// ── GET /properties  ──────────────────────────────────────────────────────────
const getProperties = asyncHandler(async (req: Request, res: Response) => {
  const { source, city, type, q, page: pageRaw, pageSize: pageSizeRaw } =
    req.query as {
      source?: string;
      city?: string;
      type?: string;
      q?: string;
      page?: string;
      pageSize?: string;
    };

  // If the search term looks like an MLS number (e.g. X12909086, S12851730), route
  // through VOW so sold/closed listings also surface. The caller will see them gated
  // behind the login overlay. Text searches stay on IDX (public, active-only).
  const trimmedQ = q?.trim() ?? '';
  const isMlsKeyQuery = /^[A-Za-z]\d{4,}$/.test(trimmedQ);

  const feedKind: FeedKind =
    source === 'featured' ? 'dla' : isMlsKeyQuery ? 'vow' : 'idx';
  const token = tokenFor(feedKind);
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

  const page = Math.max(1, parseInt(String(pageRaw ?? '1'), 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, parseInt(String(pageSizeRaw ?? '24'), 10) || 24),
  );
  const skip = (page - 1) * pageSize;

  const queryParts: string[] = [];
  const filterClauses: string[] = [];

  // MLS lookups resolve any status (sold/closed included). Other queries stay active-only.
  if (!isMlsKeyQuery) {
    filterClauses.push(`StandardStatus eq 'Active'`);
  }

  if (source === 'featured') {
    filterClauses.push(`ListOfficeName eq 'DREAM VALLEY REALTY INC.'`);
  }

  if (city?.trim()) {
    const escaped = city.trim().replace(/'/g, "''");
    filterClauses.push(`startswith(City, '${escaped}')`);
  }

  if (type?.trim()) {
    const normalizedType = type.trim().toLowerCase();
    const propertyTypeKeywords = LISTING_TYPE_TO_PROPERTY_TYPE_KEYWORDS[normalizedType] ?? [];
    if (propertyTypeKeywords.length > 0) {
      const typeClause = propertyTypeKeywords
        .map((keyword) => `contains(PropertyType, '${keyword.replace(/'/g, "''")}')`)
        .join(' or ');
      filterClauses.push(`(${typeClause})`);
    }
  }

  if (trimmedQ) {
    const escaped = trimmedQ.replace(/'/g, "''");
    // ListingId is not filterable on the IDX feed (AMPRE 1108); on TRREB it's
    // the same value as ListingKey anyway, so matching ListingKey is enough.
    if (isMlsKeyQuery) {
      // Exact MLS-number lookup. Skip Active-only filter so sold/closed resolve too.
      filterClauses.push(`ListingKey eq '${escaped}'`);
    } else {
      // ListingKey is the OData entity key — must use eq, not contains.
      // Text fields (address/city/postal) support contains().
      filterClauses.push(
        `(ListingKey eq '${escaped}'` +
          ` or contains(UnparsedAddress, '${escaped}')` +
          ` or contains(City, '${escaped}')` +
          ` or contains(PostalCode, '${escaped}'))`,
      );
    }
  }

  queryParts.push(`$filter=${encodeURIComponent(filterClauses.join(' and '))}`);
  queryParts.push(`$select=${LIST_SELECT}`);
  queryParts.push('$orderby=ListingContractDate desc');
  queryParts.push(`$top=${pageSize}`);
  queryParts.push(`$skip=${skip}`);
  queryParts.push('$count=true');

  const propUrl = `${AMPRE_BASE}/Property?${queryParts.join('&')}`;
  let properties: RawProperty[] = [];
  let total = 0;
  try {
    const pageRes = await axios.get(propUrl, { headers, timeout: 15000 });
    properties = (pageRes.data?.value ?? []) as RawProperty[];
    total = Number(pageRes.data?.['@odata.count'] ?? properties.length);
  } catch (err) {
    // AMPRE returns 400 for invalid filters (e.g. a search term that triggers
    // a malformed clause). Treat as "no results" instead of bubbling a 500 —
    // the filter is user-driven and shouldn't fail the page.
    if (axios.isAxiosError(err) && err.response?.status === 400) {
      properties = [];
      total = 0;
    } else {
      throw err;
    }
  }

  // Attach primary photo to each listing
  if (properties.length > 0) {
    const keys = properties.map((p) => p.ListingKey).filter((k): k is string => Boolean(k));
    const mediaMap: Record<string, string> = {};
    const keyChunkSize = 100;

    try {
      for (let index = 0; index < keys.length; index += keyChunkSize) {
        const keyChunk = keys.slice(index, index + keyChunkSize);
        const keyList = keyChunk.map((k) => `'${k}'`).join(',');
        const mediaUrl =
          `${AMPRE_BASE}/Media` +
          `?$filter=ResourceName eq 'Property' and ResourceRecordKey in (${keyList})` +
          `&$select=MediaURL,ResourceRecordKey,Order` +
          `&$orderby=ResourceRecordKey,Order asc`;

        const mediaItems = await fetchAllODataPages<{ MediaURL?: string; ResourceRecordKey?: string }>(
          mediaUrl,
          headers,
        );

        for (const m of mediaItems) {
          if (m.ResourceRecordKey && m.MediaURL && !mediaMap[m.ResourceRecordKey]) {
            mediaMap[m.ResourceRecordKey] = m.MediaURL;
          }
        }
      }
    } catch {
      // If media lookup fails, listings still return with fallback image.
    }

    for (const prop of properties) {
      prop.ImageURL = mediaMap[prop.ListingKey] ?? PLACEHOLDER_IMAGE_URL;
    }
  }

  // Flag listings that require login to view the full detail page. Two triggers:
  //   1. Listing isn't currently Active (sold/closed/terminated/expired) — VOW-only.
  //   2. VOW has other listings at the same address (historical turnover).
  if (properties.length > 0) {
    const pairs = properties
      .map((p) => ({
        address: String(p.UnparsedAddress ?? '').trim(),
        listingKey: p.ListingKey,
      }))
      .filter((p) => p.address.length > 0);

    const gated = await findAddressesWithHistory(pairs);
    for (const prop of properties) {
      const notActive = String(prop.StandardStatus ?? '').toLowerCase() !== 'active';
      prop.requiresLogin = notActive || gated.has(prop.ListingKey);
    }
  }

  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Properties fetched successfully',
    data: { items: properties, total, page, pageSize },
  });
});

// ── GET /properties/:listingKey  ──────────────────────────────────────────────
const getPropertyByKey = asyncHandler(async (req: Request, res: Response) => {
  const { listingKey } = req.params;
  const { source, withHistory } = req.query as { source?: string; withHistory?: string };
  // Detail page uses VOW when the caller asks for history (it's the only feed
  // that can see sold/closed records); otherwise routes by source like the list.
  const feedKind: FeedKind =
    withHistory === '1' ? 'vow' : source === 'featured' ? 'dla' : 'idx';
  const token = tokenFor(feedKind);
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

  // 1. Full property record (no $select = all fields)
  const propUrl = `${AMPRE_BASE}/Property?$filter=ListingKey eq '${listingKey}'`;
  const propRes = await axios.get(propUrl, { headers, timeout: 15000 });
  const property: RawProperty | null = propRes.data?.value?.[0] ?? null;

  if (!property) throw new ApiError(404, 'Property not found');

  // 2. All images ordered by position
  const mediaUrl =
    `${AMPRE_BASE}/Media` +
    `?$filter=ResourceName eq 'Property' and ResourceRecordKey eq '${listingKey}'` +
    `&$select=MediaURL,Order,ShortDescription` +
    `&$orderby=Order asc`;
  const mediaItems = await fetchAllODataPages<{ MediaURL?: string }>(mediaUrl, headers);
  const uniqueImages: string[] = [];
  const seenImages = new Set<string>();
  const maxImages = 30;
  for (const media of mediaItems) {
    if (!media.MediaURL) continue;
    const normalized = normalizeMediaUrl(media.MediaURL);
    if (seenImages.has(normalized)) continue;
    seenImages.add(normalized);
    uniqueImages.push(media.MediaURL);
    if (uniqueImages.length >= maxImages) break;
  }

  // 3. Rooms (optional — not all boards expose this entity)
  let rooms: unknown[] = [];
  try {
    const roomsUrl = `${AMPRE_BASE}/PropertyRooms?$filter=ListingKey eq '${listingKey}'&$orderby=RoomLevel,RoomType`;
    const roomsRes = await axios.get(roomsUrl, { headers, timeout: 10000 });
    rooms = roomsRes.data?.value ?? [];
  } catch { /* rooms endpoint may not exist */ }

  // 4. Cross-listing price history (VOW-only). For any listing at the same address,
  // oldest-first so the UI can render the timeline top-to-bottom or reverse as it likes.
  let priceHistory: Array<Record<string, unknown>> = [];
  if (withHistory === '1' && property.UnparsedAddress) {
    try {
      const vowToken = tokenFor('vow');
      if (vowToken) {
        const address = String(property.UnparsedAddress).replace(/'/g, "''");
        const historyUrl =
          `${AMPRE_BASE}/Property` +
          `?$filter=${encodeURIComponent(`UnparsedAddress eq '${address}'`)}` +
          `&$select=ListingKey,ListingId,ListingContractDate,CloseDate,ListPrice,ClosePrice,` +
            `MlsStatus,StandardStatus,TransactionType,ListOfficeName` +
          `&$orderby=${encodeURIComponent('ListingContractDate desc')}` +
          `&$top=50`;
        const historyRes = await axios.get(historyUrl, {
          headers: { Authorization: `Bearer ${vowToken}`, Accept: 'application/json' },
          timeout: 10000,
        });
        priceHistory = (historyRes.data?.value ?? []) as Array<Record<string, unknown>>;
      }
    } catch { /* VOW failure — detail page falls back to single-row history */ }
  }

  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Property fetched successfully',
    data: {
      ...property,
      images: uniqueImages.length ? uniqueImages : [PLACEHOLDER_IMAGE_URL],
      rooms,
      priceHistory,
    },
  });
});

export const propertiesController = { getProperties, getPropertyByKey };
