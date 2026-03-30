import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { propertyInquiryService } from './propertyInquiry.service';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const create = asyncHandler(async (req: Request, res: Response) => {
  const { name, phone, email, message, listingKey, propertyAddress, mlsNumber } = req.body;
  if (!name || !email || !message || !listingKey || !propertyAddress) {
    throw new ApiError(400, 'name, email, message, listingKey and propertyAddress are required');
  }
  const result = await propertyInquiryService.create({ name, phone, email, message, listingKey, propertyAddress, mlsNumber });
  sendResponse(res, { status_code: 201, success: true, message: 'Inquiry submitted successfully', data: result });
});

const getAll = asyncHandler(async (_req: Request, res: Response) => {
  const result = await propertyInquiryService.getAll();
  sendResponse(res, { status_code: 200, success: true, message: 'Inquiries fetched', data: result });
});

const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const result = await propertyInquiryService.markAsRead(req.params.id);
  sendResponse(res, { status_code: 200, success: true, message: 'Marked as read', data: result });
});

const deleteOne = asyncHandler(async (req: Request, res: Response) => {
  await propertyInquiryService.deleteOne(req.params.id);
  sendResponse(res, { status_code: 200, success: true, message: 'Deleted', data: null });
});

export const propertyInquiryController = { create, getAll, markAsRead, deleteOne };
