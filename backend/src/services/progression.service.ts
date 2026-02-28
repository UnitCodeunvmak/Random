import db from '../db';
import { WebSocketService } from './websocket.service';

export class ProgressionService {
    static async addXP(userId: string, betAmount: number) {
        const xpGained = Math.max(1, Math.floor(betAmount / 10));
        const res = await db.query(
            'UPDATE users SET xp = COALESCE(xp, 0) + $1 WHERE id = $2 RETURNING xp, level',
            [xpGained, userId]
        );
        const { xp, level } = res.rows[0];
        const nextLevelXP = (level || 1) * 1000;
        if (xp >= nextLevelXP) {
            const newLevel = (level || 1) + 1;
            await db.query('UPDATE users SET level = $1, xp = xp - $2 WHERE id = $3', [newLevel, nextLevelXP, userId]);
            WebSocketService.emitToUser(userId, 'level_up', { level: newLevel });
        }
    }

    static async getLeaderboard(type: 'wins' | 'xp' | 'balance') {
        const query = \`SELECT username, \${type} as value FROM users ORDER BY \${type} DESC LIMIT 10\`;
        const res = await db.query(query);
        return res.rows;
    }
}
