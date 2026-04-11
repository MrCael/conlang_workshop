import dotenv from 'dotenv';

dotenv.config();

function requireEnv(name) {
    const value = process.env[name];

    if (!value) throw new Error(`Missing required environment variable: ${name}`);

    return value;
}

export const env = Object.freeze({
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: process.argv.length > 2 ? process.argv[2] : 4000,

    JWT_ACCESS_SECRET: requireEnv('JWT_ACCESS_SECRET'),
    JWT_REFRESH_SECRET: requireEnv('JWT_REFRESH_SECRET'),

    APP_USER_URL: `postgresql://${requireEnv("APP_USER")}:${encodeURIComponent(requireEnv("APP_USER_PASSWORD"))}@${requireEnv("DB_HOST")}:${requireEnv("DB_PORT")}/${requireEnv("DB_NAME")}`,
    SERVICE_USER_URL: `postgresql://${requireEnv("SERVICE_USER")}:${encodeURIComponent(requireEnv("SERVICE_USER_PASSWORD"))}@${requireEnv("DB_HOST")}:${requireEnv("DB_PORT")}/${requireEnv("DB_NAME")}`,
    DEV_USER_URL: `postgresql://${requireEnv("DEV_USER")}:${encodeURIComponent(requireEnv("DEV_USER_PASSWORD"))}@${requireEnv("DB_HOST")}:${requireEnv("DB_PORT")}/${requireEnv("DB_NAME")}`
});