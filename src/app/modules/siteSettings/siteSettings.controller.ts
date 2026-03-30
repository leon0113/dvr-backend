import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { siteSettingsService } from './siteSettings.service';
import sendResponse from '../../../shared/sendResponse';

const get = asyncHandler(async (_req: Request, res: Response) => {
  const result = await siteSettingsService.get();
  sendResponse(res, { status_code: 200, success: true, message: 'Site settings fetched', data: result });
});

const update = asyncHandler(async (req: Request, res: Response) => {
  const {
    mobile,
    office,
    email,
    address,
    facebook,
    twitter,
    instagram,
    youtube,
    linkedin,
  } = req.body;
  const result = await siteSettingsService.update({
    mobile,
    office,
    email,
    address,
    facebook,
    twitter,
    instagram,
    youtube,
    linkedin,
  });
  sendResponse(res, { status_code: 200, success: true, message: 'Site settings updated', data: result });
});

export const siteSettingsController = { get, update };
