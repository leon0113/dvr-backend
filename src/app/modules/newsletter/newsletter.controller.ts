import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { newsletterService } from './newsletter.service';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const subscribe = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, 'Email is required');
  const result = await newsletterService.subscribe(email);
  sendResponse(res, { status_code: 201, success: true, message: 'Subscribed successfully', data: result });
});

const getAll = asyncHandler(async (_req: Request, res: Response) => {
  const result = await newsletterService.getAll();
  sendResponse(res, { status_code: 200, success: true, message: 'Subscribers fetched', data: result });
});

const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const result = await newsletterService.markAsRead(req.params.id);
  sendResponse(res, { status_code: 200, success: true, message: 'Marked as read', data: result });
});

const deleteOne = asyncHandler(async (req: Request, res: Response) => {
  await newsletterService.deleteOne(req.params.id);
  sendResponse(res, { status_code: 200, success: true, message: 'Deleted', data: null });
});

export const newsletterController = { subscribe, getAll, markAsRead, deleteOne };
