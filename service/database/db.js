import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

const appPool = new Pool({
    host: process.env.DB_HOST,
    port: 5432,
    user: process.env.DB_APP_USER,
    password: process.env.DB_APP_PASSWORD,
    database: process.env.DB_NAME
});

const servicePool = new Pool({
    host: process.env.DB_HOST,
    port: 5432,
    user: process.env.DB_SERVICE_USER,
    password: process.env.DB_SERVICE_PASSWORD,
    database: process.env.DB_NAME
});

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