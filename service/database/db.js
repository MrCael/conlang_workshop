import pkg from "pg";

const { Pool } = pkg;

export const pool = new Pool({
    host: "localhost",
    port: 5432,
    user: "dev_user",
    password: "conlangworkshopdev",
    database: "conlang_workshop_db",
});