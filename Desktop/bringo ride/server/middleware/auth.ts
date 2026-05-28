import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';

// Extend Express Request interface to include the user payload
export interface AuthRequest extends Request {
  user?: JwtPayload;
}

/**
 * Middleware wrapper to authenticate request via JWT Bearer tokens
 */
export const authenticateJwt = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized Access',
      message: 'Authentication header is missing. Please provide a valid Bearer token.'
    });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized Access',
      message: 'Malformed authorization header. Standard format: Bearer <token>'
    });
  }

  const token = parts[1];

  try {
    const payload = verifyToken(token);
    req.user = payload; // Attach user claims to req
    next();
  } catch (err: any) {
    console.error('[JWT Middleware] Token verification failed:', err.message);
    return res.status(403).json({
      success: false,
      error: 'Forbidden Access',
      message: 'Invalid or expired authentication token.'
    });
  }
};
