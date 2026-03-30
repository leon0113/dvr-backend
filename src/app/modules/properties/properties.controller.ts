import { Request, Response } from 'express';
import axios from 'axios';
import { asyncHandler } from '../../../helpers/asyncHandler';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const AMPRE_BASE = 'https://query.ampre.ca/odata';

const LIST_SELECT = [
  'ListingKey', 'ListingId', 'ListPrice', 'UnparsedAddress', 'City',
  'StateOrProvince', 'CountyOrParish',
  'BedroomsTotal', 'BathroomsTotalInteger', 'BuildingAreaTotal',
  'PropertyType', 'PropertySubType', 'MlsStatus', 'StandardStatus',
  'TransactionType', 'ListingContractDate', 'ListOfficeName',
].join(',');

interface RawProperty {
  ListingKey: string;
  [key: string]: unknown;
  ImageURL?: string | null;
}

// ── GET /properties  ──────────────────────────────────────────────────────────
const getProperties = asyncHandler(async (req: Request, res: Response) => {
  const token = process.env.AMPRE_TOKEN;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

  // City-only filter (matches Postman / board "City" field; zones like "Toronto E03" match "Toronto")
  const { city } = req.query as { city?: string };
  const queryParts: string[] = [];
  if (city?.trim()) {
    const escaped = city.trim().replace(/'/g, "''");
    queryParts.push(`$filter=${encodeURIComponent(`startswith(City, '${escaped}')`)}`);
  }
  queryParts.push(`$select=${LIST_SELECT}`);
  queryParts.push('$top=500');
  queryParts.push('$orderby=ListingContractDate desc');

  const propUrl = `${AMPRE_BASE}/Property?${queryParts.join('&')}`;

  const propRes = await axios.get(propUrl, { headers, timeout: 15000 });
  const properties: RawProperty[] = propRes.data?.value ?? [];

  // Attach primary photo to each listing
  if (properties.length > 0) {
    const keys = properties.map((p) => p.ListingKey).filter(Boolean);
    const keyList = keys.map((k) => `'${k}'`).join(',');

    const mediaUrl =
      `${AMPRE_BASE}/Media` +
      `?$filter=ResourceName eq 'Property' and ResourceRecordKey in (${keyList})` +
      `&$select=MediaURL,ResourceRecordKey,Order` +
      `&$orderby=ResourceRecordKey,Order asc` +
      `&$top=${keys.length}`;

    try {
      const mediaRes = await axios.get(mediaUrl, { headers, timeout: 15000 });
      const mediaMap: Record<string, string> = {};
      for (const m of (mediaRes.data?.value ?? []) as { MediaURL?: string; ResourceRecordKey?: string }[]) {
        if (m.ResourceRecordKey && m.MediaURL && !mediaMap[m.ResourceRecordKey]) {
          mediaMap[m.ResourceRecordKey] = m.MediaURL;
        }
      }
      for (const prop of properties) prop.ImageURL = mediaMap[prop.ListingKey] ?? null;
    } catch {
      for (const prop of properties) prop.ImageURL = null;
    }
  }

  sendResponse(res, { status_code: 200, success: true, message: 'Properties fetched successfully', data: properties });
});

// ── GET /properties/:listingKey  ──────────────────────────────────────────────
const getPropertyByKey = asyncHandler(async (req: Request, res: Response) => {
  const { listingKey } = req.params;
  const token = process.env.AMPRE_TOKEN;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

  // 1. Full property record (no $select = all fields)
  const propUrl = `${AMPRE_BASE}/Property?$filter=ListingKey eq '${listingKey}'&$top=1`;
  const propRes = await axios.get(propUrl, { headers, timeout: 15000 });
  const property: RawProperty | null = propRes.data?.value?.[0] ?? null;

  if (!property) throw new ApiError(404, 'Property not found');

  // 2. All images ordered by position
  const mediaUrl =
    `${AMPRE_BASE}/Media` +
    `?$filter=ResourceName eq 'Property' and ResourceRecordKey eq '${listingKey}'` +
    `&$select=MediaURL,Order,ShortDescription` +
    `&$orderby=Order asc` +
    `&$top=50`;
  const mediaRes = await axios.get(mediaUrl, { headers, timeout: 15000 });
  const images: string[] = ((mediaRes.data?.value ?? []) as { MediaURL?: string }[])
    .map((m) => m.MediaURL)
    .filter((u): u is string => Boolean(u));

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
    data: { ...property, images, rooms },
  });
});

export const propertiesController = { getProperties, getPropertyByKey };
