import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'bringo-ride-super-fallback-secret-key-2026';

export interface JwtPayload {
  userId: string;
  phone: string;
  role: 'rider' | 'driver';
}

/**
 * Generates a signed JWT for the authenticated user
 */
export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d', // Secure token valid for 7 days
  });
};

/**
 * Verifies a JWT token and returns the payload or throws an error
 */
export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
};
