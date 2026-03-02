/* Default External Imports */
import cookieParser from "cookie-parser";
import express from "express";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import cors from "cors";

dotenv.config();

/* Named External Imports */
import { json, static as static_, Router } from "express";
import { hash, compare } from "bcryptjs";

/* Default Internal Imports */
import "./crons/crons.js";

/* Internal Imports */
import { pool } from "./database/db.js";

const app = express();

// The service port. In production the front-end code is statically hosted by the service on the same port.
const port = process.argv.length > 2 ? process.argv[2] : 4000;

/*
    This function generates an access token and a refresh token
*/
function generateTokens(user_id, user_role) {
    const accessToken = jwt.sign(
        { user_id: user_id, role: user_role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        { user_id: user_id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
}

/*
    This function hashes and stores a refresh token in the database
*/
async function hashAndStoreRefreshToken(refreshToken, user_id) {
    const refreshTokenHash = hashToken(refreshToken);

    await pool.query(
        `INSERT INTO cw_refresh_tokens (user_id, token_hash, expires_at)
        VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
        [user_id, refreshTokenHash]
    );
}

/*
    This function sends an access token and a refresh token to the browser
*/
function setTokens(res, accessToken, refreshToken) {
    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
}

/*
    This function uses the access token in the browser to authenticate the user
*/
function authenticateUser(req, res, next) {
    const token = req.cookies.accessToken;

    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
        const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        req.user = payload;

        next();
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }
}

/*
    This function returns a hashed token for storage
*/
function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

/*
    This function validates that a user has a specific role
*/
function authorizeRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(401).json({ error: "Forbidden" });
        }

        next();
    };
}

// JSON body parsing using built-in middleware
app.use(json());

// Use the cookie parser middleware for tracking authentication tokens
app.use(cookieParser());

// Serve up the front-end static content hosting
app.use(static_("public"));

/*
    This middleware enables cors to allow frontend to send cookies with axios
*/
app.use(cors({
    origin: "http://localhost:5173", // Frontend url with port
    credentials: true // Allow cookies to be sent
}));

/*
    Create router for service endpoints
*/
var apiRouter = Router();
app.use(`/api`, apiRouter);

/*
    This endpoint creates a user upon signup and returns the correct error if one is thrown
*/
apiRouter.post("/signup", async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const passwordHash = await hash(password, 10);

        await pool.query(
            "INSERT INTO cw_users (username, email, password_hash) VALUES ($1, $2, $3)",
            [username, email, passwordHash]
        );

        return res.status(201).json({ message: "User created" });
    } catch (err) {
        if (err.code === "23505") {            
            if (err.constraint === "cw_users_username_key") {
                return res.status(400).json({ field: "username", error: "Username already taken" });
            }
            
            if (err.constraint == "cw_users_email_key") {
                return res.status(400).json({ field: "email", error: "Email already registered" });
            }
        }

        return res.status(500).json({ error: "Server error" });
    }
});

/*
    This endpoint logs in an existing user and returns an error if given credentials are incorrect
*/
apiRouter.post("/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        const result = await pool.query(
            "SELECT id, password_hash, role FROM cw_users WHERE username = $1",
            [username]
        );

        if (result.rows.length === 0) {
            /* Don't tell user that username was incorrect, just that something was */
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const user = result.rows[0];
        const valid = await compare(password, user.password_hash);

        if (!valid) {
            /* Don't tell user that password was incorrect, just that something was */
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const { accessToken, refreshToken } = generateTokens(user.id, user.role);

        await hashAndStoreRefreshToken(refreshToken, user.id);
        setTokens(res, accessToken, refreshToken);

        return res.status(200).json({ message: "Login successful" });
    } catch (err) {
        return res.status(500).json({ error: "Server error" });
    }
});

/*
    This endpoint refreshes the refresh token and generates a new access token
*/
apiRouter.post("/refresh", async (req, res) => {
    const token = req.cookies.refreshToken;

    if (!token) return res.status(401).json({ error: "Unauthorized" });

    let payload;

    try {
        payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }

    const tokenHash = hashToken(token);

    const result = await pool.query(
        "SELECT * FROM cw_refresh_tokens WHERE token_hash = $1 AND expires_at > NOW()",
        [tokenHash]
    );

    if (result.rows.length === 0) {
        return res.status(401).json({ error: "Token reuse detected" });
    }

    await pool.query(
        "DELETE FROM cw_refresh_tokens WHERE token_hash = $1",
        [tokenHash]
    );

    const role = await pool.query(
        "SELECT role FROM cw_users WHERE id = $1",
        [payload.user_id]
    );

    const { accessToken, refreshToken } = generateTokens(payload.user_id, role.rows[0].role);

    await hashAndStoreRefreshToken(refreshToken, payload.user_id);
    setTokens(res, accessToken, refreshToken);

    return res.status(200).json({ message: "Refresh completed" });
});

/*
    This endpoint deletes the refresh token from the database and removes access and refresh tokens from browser cookies
*/
apiRouter.post("/logout", async (req, res) => {
    const token = req.cookies.refreshToken;

    if (!token) return res.status(204).json({ message: "Not logged in to begin with "}); /// I don't know how I feel about this message

    const tokenHash = hashToken(token);

    await pool.query(
        "DELETE FROM cw_refresh_tokens WHERE token_hash = $1",
        [tokenHash]
    );

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return res.status(200).json({ message: "Logged out" });
});

/*
    This endpoint is run each time the app component is mounted and it checks if the user is currently logged in
*/
apiRouter.get("/me", authenticateUser, async (req, res) => {
    const result = await pool.query(
        "SELECT id, username, role FROM cw_users WHERE id = $1",
        [req.user.user_id]
    );

    if (result.rowCount === 0) {
        return res.status(401).json({ error: "Unauthorized" });
    } else {
        return res.status(200).json(result.rows[0]);
    }
});

/*
    This endpoint is a default error handler
*/
app.use(function (err, _req, res, _next) {
    return res.status(500).send({ type: err.name, message: err.message });
});

/*
    This endpoint returns the application's default page if the path is unknown
*/
app.use((_req, res) => {
    res.sendFile("index.html", { root: "public" });
});

/*
    This endpoint listens for api calls
*/
app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});