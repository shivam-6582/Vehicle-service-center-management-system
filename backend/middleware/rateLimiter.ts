import { Request, Response, NextFunction } from 'express';

const ipRequestsMap = new Map<string, { count: number; resetTime: number }>();

export const rateLimiter = (options: { windowMs?: number; max?: number; message?: string } = {}) => {
  const windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes
  const max = options.max || 100; // Max 100 requests per window
  const message = options.message || 'Too many requests from this IP, please try again after 15 minutes.';

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = String(req.ip || req.headers['x-forwarded-for'] || '127.0.0.1');
    const now = Date.now();

    const record = ipRequestsMap.get(ip);

    if (!record || now > record.resetTime) {
      ipRequestsMap.set(ip, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      return res.status(429).json({ success: false, message });
    }

    record.count += 1;
    return next();
  };
};
