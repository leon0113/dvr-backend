import { Request, Response, NextFunction, RequestHandler } from 'express';
import ApiError from '../errors/ApiError';
import { jwtHelpers } from './jwtHelpers';
import config from '../config';

export const verifyAdmin: RequestHandler = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    let token: string | undefined;

    // Accept from Authorization: Bearer <token> header (frontend sends this)
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else {
      // Fallback: cookie
      token = req.cookies?.[config.token_cookie_key];
    }

    if (!token) throw new ApiError(401, 'Login required');

    const decoded = jwtHelpers.verifyToken(token, config.jwt_secret);

    if (decoded.role !== 'admin') {
      throw new ApiError(403, 'Admin access required');
    }

    req.user = decoded;
    next();
  } catch (error) {
    next(error);
  }
};
