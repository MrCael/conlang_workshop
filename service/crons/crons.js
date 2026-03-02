import cron from "node-cron";

/* Internal Functions */
import { deleteExpiredRefreshTokens } from "./cleanup.js";

/*
    This cron runs custom refresh token cleanup function every day at midnight
*/
cron.schedule("0 0 * * *", async () => {
    console.log("[CRON] Running expired refresh token cleanup...");
    await deleteExpiredRefreshTokens();
});