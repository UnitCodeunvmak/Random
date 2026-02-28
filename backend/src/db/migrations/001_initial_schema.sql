-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(20) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    balance DECIMAL(12,2) DEFAULT 0 NOT NULL,
    is_god_admin BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    last_login TIMESTAMP,

    -- Permissions (ALL 50+ individual columns)
    user_can_bet BOOLEAN DEFAULT true,
    user_can_view_leaderboards BOOLEAN DEFAULT true,
    user_can_create_private_rooms BOOLEAN DEFAULT false,
    user_can_chat BOOLEAN DEFAULT true,
    user_can_view_bet_feed BOOLEAN DEFAULT true,
    user_can_receive_daily_bonus BOOLEAN DEFAULT true,
    can_manage_users BOOLEAN DEFAULT false,
    can_audit_logs BOOLEAN DEFAULT false,
    can_adjust_balances BOOLEAN DEFAULT false,
    can_view_all_stats BOOLEAN DEFAULT false,
    can_create_announcements BOOLEAN DEFAULT false,
    can_modify_games BOOLEAN DEFAULT false,
    can_access_admin_panel BOOLEAN DEFAULT false,
    can_view_audit_logs BOOLEAN DEFAULT false,
    can_export_data BOOLEAN DEFAULT false,
    can_manage_achievements BOOLEAN DEFAULT false,
    can_manage_titles BOOLEAN DEFAULT false,
    can_manage_daily_bonus BOOLEAN DEFAULT false,
    can_manage_house_modifiers BOOLEAN DEFAULT false,
    can_view_all_transactions BOOLEAN DEFAULT false,
    can_manage_game_settings BOOLEAN DEFAULT false,
    can_manage_themes BOOLEAN DEFAULT false,
    can_manage_sound_settings BOOLEAN DEFAULT false,
    can_manage_user_roles BOOLEAN DEFAULT false,
    can_ban_users BOOLEAN DEFAULT false,
    can_mute_users BOOLEAN DEFAULT false,
    can_view_ip_addresses BOOLEAN DEFAULT false,
    can_manage_webhooks BOOLEAN DEFAULT false,
    can_view_system_logs BOOLEAN DEFAULT false,
    can_manage_backups BOOLEAN DEFAULT false,
    can_manage_server_settings BOOLEAN DEFAULT false,
    can_run_maintenance BOOLEAN DEFAULT false,
    can_view_performance_metrics BOOLEAN DEFAULT false,
    can_manage_websocket_settings BOOLEAN DEFAULT false,
    can_manage_rate_limits BOOLEAN DEFAULT false,
    can_view_error_logs BOOLEAN DEFAULT false,
    can_manage_testing_tools BOOLEAN DEFAULT false,
    can_manage_feature_flags BOOLEAN DEFAULT false,
    can_manage_api_keys BOOLEAN DEFAULT false,
    can_view_user_details BOOLEAN DEFAULT false,
    can_manage_god_admin_settings BOOLEAN DEFAULT false,
    can_override_timeouts BOOLEAN DEFAULT false,
    can_manage_tournaments BOOLEAN DEFAULT false,
    can_view_compliance_reports BOOLEAN DEFAULT false,
    can_manage_leaderboard_settings BOOLEAN DEFAULT false,
    can_manage_bot_integrations BOOLEAN DEFAULT false,
    can_manage_fraud_alerts BOOLEAN DEFAULT false,
    can_manage_risk_limits BOOLEAN DEFAULT false,
    can_override_balance_checks BOOLEAN DEFAULT false,
    can_manage_notifications BOOLEAN DEFAULT false,
    can_view_private_rooms BOOLEAN DEFAULT false,
    can_delete_messages BOOLEAN DEFAULT false
);

-- Transactions table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    old_balance DECIMAL(12,2) NOT NULL,
    new_balance DECIMAL(12,2) NOT NULL,
    type VARCHAR(20) NOT NULL,
    game_id VARCHAR(50),
    cashier_id UUID REFERENCES users(id),
    note TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Audit Logs table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_type VARCHAR(50) NOT NULL,
    performed_by UUID REFERENCES users(id),
    target_user UUID REFERENCES users(id),
    details JSONB,
    ip_address VARCHAR(45),
    timestamp TIMESTAMP DEFAULT NOW()
);

-- Game Sessions table
CREATE TABLE game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    players JSONB DEFAULT '[]',
    bets JSONB DEFAULT '[]',
    outcomes JSONB DEFAULT '{}',
    provably_fair_data JSONB,
    started_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP
);
