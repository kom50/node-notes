import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/environment.js';

export interface Context {
  req: Request;
  res: Response;
  userId?: string;
  createToken: (userId: string) => string;
}

export interface AuthPayload {
  token: string;
  user: any;
}

const jwtSecret = env.jwtSecret;
const jwtExpiresIn = env.jwtExpiresIn;

export const createContext = async ({
  req,
  res,
}: {
  req: Request;
  res: Response;
}) => {
  const context: Context = {
    req,
    res,
    createToken: (userId: string) => {
      if (!jwtSecret) {
        throw new Error('JWT_SECRET must be defined in your environment.');
      }

      return jwt.sign({ userId }, jwtSecret, {
        expiresIn: jwtExpiresIn as unknown as number,
      });
    },
  };

  // Extract token from authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, env.jwtSecret) as { userId: string };
      context.userId = decoded.userId;
    } catch (error) {
      // Token is invalid, but we don't throw here
      console.warn('Invalid token:', error);
    }
  }

  return context;
};
