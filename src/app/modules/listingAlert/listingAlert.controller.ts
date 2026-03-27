import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { listingAlertService } from './listingAlert.service';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const createAlert = asyncHandler(async (req: Request, res: Response) => {
  const { city, email, type } = req.body;
  if (!city || !email) throw new ApiError(400, 'City and email are required');

  const result = await listingAlertService.createAlert(city, email, type ?? 'new-listing');
  sendResponse(res, {
    status_code: 201,
    success: true,
    message: 'Alert registered successfully',
    data: result,
  });
});

const getAllAlerts = asyncHandler(async (req: Request, res: Response) => {
  const result = await listingAlertService.getAllAlerts();
  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Alerts fetched successfully',
    data: result,
  });
});

const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await listingAlertService.markAsRead(id);
  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Marked as read',
    data: result,
  });
});

const deleteAlert = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  await listingAlertService.deleteAlert(id);
  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Alert deleted',
    data: null,
  });
});

export const listingAlertController = {
  createAlert,
  getAllAlerts,
  markAsRead,
  deleteAlert,
};
