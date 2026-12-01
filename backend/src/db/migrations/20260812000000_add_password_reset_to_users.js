// backend/src/db/migrations/20260812000000_add_password_reset_to_users.js
export const up = (pgm) => {
    pgm.sql(`
        ALTER TABLE users
            ADD COLUMN IF NOT EXISTS reset_password_token VARCHAR(255),
            ADD COLUMN IF NOT EXISTS reset_password_expires_at TIMESTAMP WITH TIME ZONE;

        CREATE INDEX IF NOT EXISTS idx_users_reset_password_token
            ON users(reset_password_token)
            WHERE reset_password_token IS NOT NULL;
    `);
};

export const down = (pgm) => {
    pgm.sql(`
        DROP INDEX IF EXISTS idx_users_reset_password_token;
        ALTER TABLE users
            DROP COLUMN IF EXISTS reset_password_token,
            DROP COLUMN IF EXISTS reset_password_expires_at;
    `);
};