import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../db';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const SALT_ROUNDS = 10;

export class AuthService {
    static async register(username: string, password_hash: string) {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');
            const countRes = await client.query('SELECT COUNT(*) FROM users');
            const isFirstUser = parseInt(countRes.rows[0].count) === 0;
            const hashedPassword = await bcrypt.hash(password_hash, SALT_ROUNDS);

            let query: string;
            let values: any[];

            if (isFirstUser) {
                const permissionCols = [
                    'user_can_bet', 'user_can_view_leaderboards', 'user_can_create_private_rooms',
                    'user_can_chat', 'user_can_view_bet_feed', 'user_can_receive_daily_bonus',
                    'can_manage_users', 'can_audit_logs', 'can_adjust_balances', 'can_view_all_stats',
                    'can_create_announcements', 'can_modify_games', 'can_access_admin_panel',
                    'can_view_audit_logs', 'can_export_data', 'can_manage_achievements',
                    'can_manage_titles', 'can_manage_daily_bonus', 'can_manage_house_modifiers',
                    'can_view_all_transactions', 'can_manage_game_settings', 'can_manage_themes',
                    'can_manage_sound_settings', 'can_manage_user_roles', 'can_ban_users',
                    'can_mute_users', 'can_view_ip_addresses', 'can_manage_webhooks',
                    'can_view_system_logs', 'can_manage_backups', 'can_manage_server_settings',
                    'can_run_maintenance', 'can_view_performance_metrics', 'can_manage_websocket_settings',
                    'can_manage_rate_limits', 'can_view_error_logs', 'can_manage_testing_tools',
                    'can_manage_feature_flags', 'can_manage_api_keys', 'can_view_user_details',
                    'can_manage_god_admin_settings', 'can_override_timeouts', 'can_manage_tournaments',
                    'can_view_compliance_reports', 'can_manage_leaderboard_settings',
                    'can_manage_bot_integrations', 'can_manage_fraud_alerts', 'can_manage_risk_limits',
                    'can_override_balance_checks', 'can_manage_notifications', 'can_view_private_rooms',
                    'can_delete_messages'
                ];
                query = `
                    INSERT INTO users (username, password_hash, is_god_admin, ${permissionCols.join(', ')})
                    VALUES ($1, $2, true, ${permissionCols.map(() => 'true').join(', ')})
                    RETURNING *
                `;
                values = [username, hashedPassword];
            } else {
                query = 'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING *';
                values = [username, hashedPassword];
            }
            const res = await client.query(query, values);
            await client.query('COMMIT');
            return res.rows[0];
        } catch (e) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }
    }

    static async login(username: string, password_plain: string) {
        const res = await db.query('SELECT * FROM users WHERE username = $1', [username]);
        if (res.rows.length === 0) throw new Error('User not found');
        const user = res.rows[0];
        const match = await bcrypt.compare(password_plain, user.password_hash);
        if (!match) throw new Error('Invalid password');
        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1d' });
        await db.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);
        return { user, token };
    }
}
