import { Request, Response } from 'express';
import { asyncHandler } from '../../../helpers/asyncHandler';
import { contactMessageService } from './contactMessage.service';
import sendResponse from '../../../shared/sendResponse';
import ApiError from '../../../errors/ApiError';

const create = asyncHandler(async (req: Request, res: Response) => {
  const { name, phone, email, message } = req.body;
  if (!name || !email || !message) throw new ApiError(400, 'Name, email and message are required');
  const result = await contactMessageService.create({ name, phone, email, message });
  sendResponse(res, { status_code: 201, success: true, message: 'Message sent successfully', data: result });
});

const getAll = asyncHandler(async (_req: Request, res: Response) => {
  const result = await contactMessageService.getAll();
  sendResponse(res, { status_code: 200, success: true, message: 'Messages fetched', data: result });
});

const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const result = await contactMessageService.markAsRead(req.params.id);
  sendResponse(res, { status_code: 200, success: true, message: 'Marked as read', data: result });
});

const deleteOne = asyncHandler(async (req: Request, res: Response) => {
  await contactMessageService.deleteOne(req.params.id);
  sendResponse(res, { status_code: 200, success: true, message: 'Deleted', data: null });
});

export const contactMessageController = { create, getAll, markAsRead, deleteOne };
