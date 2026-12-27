import { Request, Response, NextFunction } from 'express';
import { User, IUser } from '../models/User';
import { verifyToken, extractTokenFromHeader, JWTPayload } from '../utils/jwt';

export interface AuthRequest extends Request {
  user?: IUser;
  tokenPayload?: JWTPayload;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Access token not provided',
      });
      return;
    }

    const tokenPayload = verifyToken(token);

    const user = await User.findById(tokenPayload.userId).select('-password');
    if (!user) {
      res.status(401).json({
        error: 'Authentication failed',
        message: 'User not found',
      });
      return;
    }

    req.user = user;
    req.tokenPayload = tokenPayload;
    next();
  } catch (error: any) {
    if (error.message === 'Token has expired') {
      res.status(401).json({
        error: 'Token expired',
        message: 'Access token has expired. Please login again.',
      });
    } else if (error.message === 'Invalid token') {
      res.status(401).json({
        error: 'Invalid token',
        message: 'Access token is invalid',
      });
    } else {
      res.status(401).json({
        error: 'Authentication failed',
        message: 'Token verification failed',
      });
    }
  }
};

export const authorize = (...roles: ('customer' | 'admin')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Please authenticate first',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Insufficient permissions',
        message: `Access denied. Required roles: ${roles.join(', ')}`,
      });
      return;
    }

    next();
  };
};

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (token) {
      const tokenPayload = verifyToken(token);
      const user = await User.findById(tokenPayload.userId).select('-password');
      
      if (user) {
        req.user = user;
        req.tokenPayload = tokenPayload;
      }
    }

    next();
  } catch (error) {
    next();
  }
};

export const refreshTokenAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      res.status(401).json({
        error: 'Refresh token required',
        message: 'Refresh token not provided',
      });
      return;
    }

    const tokenPayload = verifyToken(token);

    if (!tokenPayload.tokenType || tokenPayload.tokenType !== 'refresh') {
      res.status(401).json({
        error: 'Invalid token type',
        message: 'Expected refresh token',
      });
      return;
    }

    const user = await User.findById(tokenPayload.userId).select('-password');
    if (!user) {
      res.status(401).json({
        error: 'User not found',
        message: 'User associated with refresh token not found',
      });
      return;
    }

    req.user = user;
    req.tokenPayload = tokenPayload;
    next();
  } catch (error: any) {
    res.status(401).json({
      error: 'Invalid refresh token',
      message: error.message || 'Refresh token verification failed',
    });
  }
};