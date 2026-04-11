/* External Imports */
import pkg from "pg";

/* Internal Imports */
import { env } from "../config/env.js";

const { Pool } = pkg;

const appPool = new Pool({ connectionString: env.APP_USER_URL });
const servicePool = new Pool({ connectionString: env.SERVICE_USER_URL });
const devPool = new Pool({ connectionString: env.DEV_USER_URL }); /* For dev purposes only */

export async function withDBAppUser(userId, callback) {
    const client = await appPool.connect();

    try {
        await client.query("BEGIN");

        if (userId) await client.query(
            "SELECT set_config('app.current_user_id', $1, true);",
            [userId]
        );

        const result = await callback(client);

        await client.query("COMMIT");
        return result;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

export async function withDBServiceUser(callback) {
    const client = await servicePool.connect();

    try {
        const result = await callback(client);
        return result;
    } catch (err) {
        throw err;
    } finally {
        client.release();
    }
}