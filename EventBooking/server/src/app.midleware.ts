import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        email: string;
    };
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;

    if (!token) {
        return res.status(401).json({ message: 'Missing access token' });
    }

    try {
        const secret = process.env.JWT_SECRET || 'event_booking';
        const payload = jwt.verify(token, secret) as { userId: string; email: string };
        req.user = { userId: payload.userId, email: payload.email };
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired access token' });
    }
};

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err);
    res.status(500).json({ message: 'Server error', detail: err.message });
};
