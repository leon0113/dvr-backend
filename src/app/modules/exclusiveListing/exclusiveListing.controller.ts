import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { exclusiveListingService } from './exclusiveListing.service';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const createRequest = asyncHandler(async (req: Request, res: Response) => {
  const {
    name, phone, email, bestTimeToContact,
    currentlyOwnOrRent, lookingToPurchase,
    minPurchasePrice, maxPurchasePrice,
    workingWithAgent, role, specialRequirements,
  } = req.body;

  if (!name || !phone || !email || !bestTimeToContact || !currentlyOwnOrRent ||
      !lookingToPurchase || !minPurchasePrice || !maxPurchasePrice || !workingWithAgent || !role) {
    throw new ApiError(400, 'All required fields must be filled');
  }

  const result = await exclusiveListingService.createRequest({
    name, phone, email, bestTimeToContact,
    currentlyOwnOrRent, lookingToPurchase,
    minPurchasePrice, maxPurchasePrice,
    workingWithAgent, role,
    specialRequirements: specialRequirements || '',
  });

  sendResponse(res, {
    status_code: 201,
    success: true,
    message: 'Exclusive listing request submitted successfully',
    data: result,
  });
});

const getAllRequests = asyncHandler(async (req: Request, res: Response) => {
  const result = await exclusiveListingService.getAllRequests();
  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Requests fetched successfully',
    data: result,
  });
});

const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await exclusiveListingService.markAsRead(id);
  sendResponse(res, { status_code: 200, success: true, message: 'Marked as read', data: result });
});

const deleteRequest = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  await exclusiveListingService.deleteRequest(id);
  sendResponse(res, { status_code: 200, success: true, message: 'Request deleted', data: null });
});

export const exclusiveListingController = {
  createRequest,
  getAllRequests,
  markAsRead,
  deleteRequest,
};
