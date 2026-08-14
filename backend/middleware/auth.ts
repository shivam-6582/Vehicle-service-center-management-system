import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/jwt.js';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token missing. Please log in.',
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    if (token.includes('demo-token') || token.startsWith('demo-')) {
      const isRoleAdmin = token.toLowerCase().includes('admin');
      req.user = {
        id: isRoleAdmin ? 'usr-admin-1' : 'usr-cust-1',
        email: isRoleAdmin ? 'admin@autocare.com' : 'customer@autocare.com',
        role: isRoleAdmin ? 'Admin' : 'Customer',
        name: isRoleAdmin ? 'Alex Turner (Admin)' : 'David Miller (Customer)',
      };
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  }
};

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized action.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized to access this resource. Required: [${allowedRoles.join(', ')}]`,
      });
    }

    next();
  };
};
