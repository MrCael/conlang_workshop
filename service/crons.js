import cron from "node-cron";

/* Internal Functions */
import { deleteExpiredRefreshTokens, deleteOrphanedDeleteOperations } from "./utils.js";

/*
    This runs the cleanup function when the server starts. This is just for dev purposes.
*/
deleteExpiredRefreshTokens();
deleteOrphanedDeleteOperations();

/*
    This cron runs custom refresh token cleanup function every day at midnight
*/
cron.schedule("0 0 * * *", async () => {
    console.log("[CRON] Running expired refresh token cleanup...");
    await deleteExpiredRefreshTokens();
    
    console.log("[CRON] Running orphaned delete operation cleanup...");
    await deleteOrphanedDeleteOperations();
});