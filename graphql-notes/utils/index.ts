import jwt from 'jsonwebtoken';
import { Request } from 'express';

const APP_SECRET = process.env.APP_SECRET || 'your-secret-key';

export function getUserId(req: Request) {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '');
    const { userId } = jwt.verify(token, APP_SECRET) as { userId: string };
    return userId;
  }
  return null;
}
