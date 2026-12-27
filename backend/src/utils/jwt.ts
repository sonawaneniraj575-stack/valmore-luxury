import jwt from 'jsonwebtoken';
import { IUser } from '../models/User';

interface JWTPayload {
  userId: string;
  email: string;
  role: 'customer' | 'admin';
  tokenType?: string;
  iat?: number;
  exp?: number;
}

export const generateAccessToken = (user: IUser): string => {
  const payload: JWTPayload = {
    userId: (user._id as any).toString(),
    email: user.email,
    role: user.role,
  };

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not found');
  
  return (jwt as any).sign(payload, secret, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

export const verifyToken = (token: string): JWTPayload => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not found');
  
  try {
    const decoded = (jwt as any).verify(token, secret) as JWTPayload;
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token has expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    } else {
      throw new Error('Token verification failed');
    }
  }
};

export const generateRefreshToken = (user: IUser): string => {
  const payload = {
    userId: (user._id as any).toString(),
    tokenType: 'refresh',
  };

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not found');
  
  return (jwt as any).sign(payload, secret, {
    expiresIn: '7d',
  });
};

export const extractTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }
  
  return parts[1];
};

export { JWTPayload };