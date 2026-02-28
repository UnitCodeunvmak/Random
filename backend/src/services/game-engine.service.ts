import db from '../db';

export abstract class GameEngineService {
    abstract gameType: string;

    async validateBet(userId: string, amount: number): Promise<boolean> {
        const res = await db.query('SELECT balance FROM users WHERE id = $1', [userId]);
        if (res.rows.length === 0) return false;
        return parseFloat(res.rows[0].balance) >= amount;
    }

    async deductBalance(userId: string, amount: number, gameId: string): Promise<number> {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');
            const res = await client.query(
                'UPDATE users SET balance = balance - $1 WHERE id = $2 RETURNING balance',
                [amount, userId]
            );
            const newBalance = parseFloat(res.rows[0].balance);
            await client.query(
                'INSERT INTO transactions (user_id, amount, old_balance, new_balance, type, game_id) VALUES ($1, $2, $3, $4, $5, $6)',
                [userId, -amount, newBalance + amount, newBalance, 'bet', gameId]
            );
            await client.query('COMMIT');
            return newBalance;
        } catch (e) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }
    }

    async addWin(userId: string, amount: number, gameId: string): Promise<number> {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');
            const res = await client.query(
                'UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING balance',
                [amount, userId]
            );
            const newBalance = parseFloat(res.rows[0].balance);
            await client.query(
                'INSERT INTO transactions (user_id, amount, old_balance, new_balance, type, game_id) VALUES ($1, $2, $3, $4, $5, $6)',
                [userId, amount, newBalance - amount, newBalance, 'win', gameId]
            );
            await client.query('COMMIT');
            return newBalance;
        } catch (e) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }
    }

    async logGameSession(data: any) {
        return await db.query(
            'INSERT INTO game_sessions (game_type, players, bets, outcomes, provably_fair_data) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [this.gameType, JSON.stringify(data.players), JSON.stringify(data.bets), JSON.stringify(data.outcomes), JSON.stringify(data.provablyFair)]
        );
    }
}
