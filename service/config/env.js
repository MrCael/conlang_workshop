import dotenv from 'dotenv';

dotenv.config();

function requireEnv(name) {
    const value = process.env[name];

    if (!value) throw new Error(`Missing required environment variable: ${name}`);

    return value;
}

export const env = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: process.argv.length > 2 ? process.argv[2] : 4000,

    JWT_ACCESS_SECRET: requireEnv('JWT_ACCESS_SECRET'),
    JWT_REFRESH_SECRET: requireEnv('JWT_REFRESH_SECRET'),

    APP_USER_URL: requireEnv('APP_USER_URL'),
    SERVICE_USER_URL: requireEnv('SERVICE_USER_URL'),
    DEV_USER_URL: requireEnv('DEV_USER_URL'),
};