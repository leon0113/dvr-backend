import { Request, Response } from 'express';
import { asyncHandler } from '../../../../helpers/asyncHandler';
import { authService } from './user.service';
import sendResponse from '../../../../shared/sendResponse';
import config from '../../../../config';
import ApiError from '../../../../errors/ApiError';

const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const result = await authService.loginUser(email, password);

  res.cookie(config.token_cookie_key, result.token, {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: 'lax',
  });

  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Login successful',
    data: { token: result.token, role: result.role, name: result.name },
  });
});

const logoutUser = asyncHandler(async (req: Request, res: Response) => {
  res.clearCookie(config.token_cookie_key);
  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
});

export const authController = { loginUser, logoutUser };
