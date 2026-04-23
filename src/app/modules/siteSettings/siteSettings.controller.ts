import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { siteSettingsService } from './siteSettings.service';
import sendResponse from '../../../shared/sendResponse';
import { jwtHelpers } from '../../../helpers/jwtHelpers';
import config from '../../../config';
import { clearNotifyInboxCache } from '../../../helpers/siteNotifyEmail';

function isAdminBearerRequest(req: Request): boolean {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return false;
    const decoded = jwtHelpers.verifyToken(authHeader.slice(7), config.jwt_secret);
    return (decoded as { role?: string }).role === 'admin';
  } catch {
    return false;
  }
}

const get = asyncHandler(async (req: Request, res: Response) => {
  const result = await siteSettingsService.get();
  const admin = isAdminBearerRequest(req);
  if (!admin) {
    const { notificationEmail: _omit, ...publicData } = result;
    sendResponse(res, {
      status_code: 200,
      success: true,
      message: 'Site settings fetched',
      data: publicData,
    });
    return;
  }
  sendResponse(res, { status_code: 200, success: true, message: 'Site settings fetched', data: result });
});

const update = asyncHandler(async (req: Request, res: Response) => {
  const {
    mobile,
    office,
    email,
    address,
    notificationEmail,
    facebook,
    twitter,
    instagram,
    youtube,
    linkedin,
    heroHeadline,
    heroSubtext,
  } = req.body;
  const result = await siteSettingsService.update({
    mobile,
    office,
    email,
    address,
    notificationEmail,
    facebook,
    twitter,
    instagram,
    youtube,
    linkedin,
    heroHeadline,
    heroSubtext,
  });
  clearNotifyInboxCache();
  sendResponse(res, { status_code: 200, success: true, message: 'Site settings updated', data: result });
});

export const siteSettingsController = { get, update };
