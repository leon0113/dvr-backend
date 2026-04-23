import { Request, Response } from 'express';
import axios from 'axios';
import { asyncHandler } from '../../../helpers/asyncHandler';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const AMPRE_BASE = 'https://query.ampre.ca/odata';
const PLACEHOLDER_IMAGE_URL = 'https://placehold.co/800x600?text=No+Image';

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

  const token =
    source === 'featured'
      ? (process.env.AMPRE_TOKEN_DVR || process.env.AMPRE_TOKEN)
      : process.env.AMPRE_TOKEN;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

  const page = Math.max(1, parseInt(String(pageRaw ?? '1'), 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, parseInt(String(pageSizeRaw ?? '24'), 10) || 24),
  );
  const skip = (page - 1) * pageSize;

  const queryParts: string[] = [];
  const filterClauses: string[] = [];

  filterClauses.push(`StandardStatus eq 'Active'`);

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

  if (q?.trim()) {
    const escaped = q.trim().replace(/'/g, "''");
    // ListingKey is the OData entity key — use eq, not contains (AMPRE 400s otherwise).
    // Other text fields support contains().
    filterClauses.push(
      `(ListingKey eq '${escaped}'` +
        ` or contains(ListingId, '${escaped}')` +
        ` or contains(UnparsedAddress, '${escaped}')` +
        ` or contains(City, '${escaped}'))`,
    );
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
  const { source } = req.query as { source?: string };
  const token =
    source === 'featured'
      ? (process.env.AMPRE_TOKEN_DVR || process.env.AMPRE_TOKEN)
      : process.env.AMPRE_TOKEN;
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

  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Property fetched successfully',
    data: { ...property, images: uniqueImages.length ? uniqueImages : [PLACEHOLDER_IMAGE_URL], rooms },
  });
});

export const propertiesController = { getProperties, getPropertyByKey };
