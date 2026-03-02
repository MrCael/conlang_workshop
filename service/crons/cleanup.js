import { pool } from "../database/db.js";

export async function deleteExpiredRefreshTokens() {
    try {
        const result = await pool.query("DELETE FROM cw_refresh_tokens WHERE expires_at <= NOW()");

        console.log(`[CRON] Deleted ${result.rowCount} expired refresh tokens`);
    } catch (err) {
        console.error("[CRON] Failed to delete expired tokens:", err);
    }
}