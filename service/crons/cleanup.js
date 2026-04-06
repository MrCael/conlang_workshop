import { withDBServiceUser } from "../database/db.js";

export async function deleteExpiredRefreshTokens() {
    try {
        const rowsDeleted = await withDBServiceUser(async (client) => {
            const result = await client.query("DELETE FROM cw_refresh_tokens WHERE expires_at <= NOW();");
            
            return result.rowCount;
        });

        console.log(`[CRON] Deleted ${rowsDeleted} expired refresh tokens`);
    } catch (err) {
        console.error("[CRON] Failed to delete expired tokens:", err);
    }
}