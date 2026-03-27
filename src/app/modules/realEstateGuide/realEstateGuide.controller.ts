import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { realEstateGuideService } from './realEstateGuide.service';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const createRequest = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, selectedReports, role } = req.body;

  if (!name || !email || !phone || !role) {
    throw new ApiError(400, 'Name, email, phone, and role are required');
  }

  const result = await realEstateGuideService.createRequest({
    name,
    email,
    phone,
    selectedReports: selectedReports || [],
    role,
  });

  sendResponse(res, {
    status_code: 201,
    success: true,
    message: 'Report request submitted successfully',
    data: result,
  });
});

const getAllRequests = asyncHandler(async (_req: Request, res: Response) => {
  const result = await realEstateGuideService.getAllRequests();
  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Requests fetched successfully',
    data: result,
  });
});

const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await realEstateGuideService.markAsRead(id);
  sendResponse(res, { status_code: 200, success: true, message: 'Marked as read', data: result });
});

const deleteRequest = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  await realEstateGuideService.deleteRequest(id);
  sendResponse(res, { status_code: 200, success: true, message: 'Request deleted', data: null });
});

export const realEstateGuideController = {
  createRequest,
  getAllRequests,
  markAsRead,
  deleteRequest,
};
