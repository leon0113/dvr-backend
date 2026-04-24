import { Request, Response } from 'express';
import { asyncHandler } from '../../../../helpers/asyncHandler';
import { authService } from './user.service';
import sendResponse from '../../../../shared/sendResponse';
import config from '../../../../config';
import ApiError from '../../../../errors/ApiError';
import { jwtHelpers } from '../../../../helpers/jwtHelpers';

const setAuthCookie = (res: Response, token: string) => {
  res.cookie(config.token_cookie_key, token, {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: 'lax',
  });
};

const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const result = await authService.loginUser(email, password);
  setAuthCookie(res, result.token);

  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Login successful',
    data: { token: result.token, role: result.role, name: result.name, email: result.email },
  });
});

const signupUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  if (typeof password !== 'string' || password.length < 7) {
    throw new ApiError(400, 'Password must be at least 7 characters');
  }

  const result = await authService.signupUser(email, password);
  setAuthCookie(res, result.token);

  sendResponse(res, {
    status_code: 201,
    success: true,
    message: 'Account created',
    data: { token: result.token, role: result.role, name: result.name, email: result.email },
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

// Admin-only: list signed-up users for the dashboard table.
const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[config.token_cookie_key] || extractBearer(req);
  if (!token) throw new ApiError(401, 'Login required');

  let decoded: { role?: string } | null = null;
  try {
    decoded = jwtHelpers.verifyToken(token, config.jwt_secret) as { role?: string };
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
  if (decoded?.role !== 'admin') throw new ApiError(403, 'Admin access only');

  const users = await authService.listUsers();
  sendResponse(res, {
    status_code: 200,
    success: true,
    message: 'Users fetched successfully',
    data: users,
  });
});

const extractBearer = (req: Request): string | null => {
  const h = req.headers.authorization;
  if (h && h.startsWith('Bearer ')) return h.slice(7);
  return null;
};

export const authController = { loginUser, signupUser, logoutUser, listUsers };
