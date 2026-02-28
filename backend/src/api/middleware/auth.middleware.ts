import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import db from '../../db';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

export const authMiddleware = async (req: any, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        const userRes = await db.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
        if (userRes.rows.length === 0) return res.status(401).json({ message: 'User not found' });
        req.user = userRes.rows[0];
        next();
    } catch (e) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

export const permissionMiddleware = (permission: string) => {
    return (req: any, res: Response, next: NextFunction) => {
        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
        if (req.user.is_god_admin) return next();
        if (req.user[permission]) return next();
        return res.status(403).json({ message: 'Forbidden' });
    };
};
