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

/* Named Internal Imports */
import { withDBAppUser } from "./database/db.js";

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
async function hashAndStoreRefreshToken(client, refreshToken, user_id) {
    const refreshTokenHash = hashToken(refreshToken);

    await client.query(
        `INSERT INTO cw_refresh_tokens (user_id, token_hash, expires_at)
        VALUES ($1, $2, NOW() + INTERVAL '7 days');`,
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
        req.user = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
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
    This function takes an update object and converts it into a string for a database query
*/
function parseUpdates(updates, allowedColumns) {
    /* Convert the update object into a list */
    const updateList = Object.entries(updates);

    /* Filter the list based on allowed columns */
    const filteredList = updateList.filter(([key, _]) => allowedColumns.includes(key));

    /* Create a string of the form "column1 = $1, column2 = $2, ..." with the columns from the filtered list */
    const setString = filteredList.map(([key, _], index) => `${key} = $${index + 1}`).join(", ");

    /* Extract values from the filtered list */
    const values = filteredList.map(([_, value]) => value);

    return { setString, values };
}

/*
    This function validates that a user has a specific role
*/
function authorizeRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role) return res.status(401).json({ error: "Forbidden" });

        next();
    };
}

/*
    This middleware enables JSON body parsing
*/
app.use(json());

/*
    This middleware automatically parses cookies sent from the browser
*/
app.use(cookieParser());

/*
    This middleware serves up front-end static content hosting
*/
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

        const user = await withDBAppUser(null, async (client) => {
            const result = await client.query(
                "INSERT INTO cw_users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, role;",
                [username, email, passwordHash]
            );
            
            return result.rows[0];
        });

        return res.status(201).json(user);
    } catch (err) {
        console.log(err);

        if (err.code === "23505") {            
            if (err.constraint === "cw_users_username_key") return res.status(400).json({ field: "username", error: "Username already taken" });
            if (err.constraint === "cw_users_email_key") return res.status(400).json({ field: "email", error: "Email already registered" });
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
        const { accessToken, refreshToken, user } = await withDBAppUser(null, async (client) => {
            const result = await client.query(
                "SELECT id, username, password_hash, role FROM cw_users WHERE username = $1;",
                [username]
            );

            /* Don't tell user that username was incorrect, just that something was */
            if (result.rows.length === 0) throw new Error("INVALID_CREDENTIALS");

            const user = result.rows[0];
            const valid = await compare(password, user.password_hash);

            /* Don't tell user that password was incorrect, just that something was */
            if (!valid) throw new Error("INVALID_CREDENTIALS");

            const { accessToken, refreshToken } = generateTokens(user.id, user.role);

            await hashAndStoreRefreshToken(client, refreshToken, user.id);

            return { accessToken, refreshToken, user: { id: user.id, username: user.username, role: user.role} };
        });
        
        setTokens(res, accessToken, refreshToken);

        return res.status(200).json(user);
    } catch (err) {
        console.log(err);

        if (err.message === "INVALID_CREDENTIALS") return res.status(401).json({ error: "Invalid credentials" });

        return res.status(500).json({ error: "Server error" });
    }
});

/*
    This endpoint refreshes the refresh token and generates a new access token
*/
apiRouter.post("/refresh", async (req, res) => {
    const token = req.cookies.refreshToken;
    let payload;

    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
        payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }

    const tokenHash = hashToken(token);

    try {
        const { accessToken, refreshToken } = await withDBAppUser(payload.user_id, async (client) => {
            const deleteResult = await client.query(
                "DELETE FROM cw_refresh_tokens WHERE token_hash = $1 AND expires_at > NOW() RETURNING *;",
                [tokenHash]
            );

            if (deleteResult.rows.length === 0) throw new Error("TOKEN_REUSE");

            const roleResult = await client.query(
                "SELECT role FROM cw_users WHERE id = $1;",
                [payload.user_id]
            );

            const { accessToken, refreshToken } = generateTokens(payload.user_id, roleResult.rows[0].role, "user");

            await hashAndStoreRefreshToken(client, refreshToken, payload.user_id);

            return { accessToken, refreshToken };
        });

        setTokens(res, accessToken, refreshToken);

        return res.status(200).json({ message: "Refresh completed" });
    } catch (err) {
        console.error(err);

        if (err.message === "TOKEN_REUSE") return res.status(401).json({ error: "Token reuse detected" });

        return res.status(500).json({ error: "Server error" });
    }
});

/*
    This endpoint deletes the refresh token from the database and removes access and refresh tokens from browser cookies
*/
apiRouter.post("/logout", async (req, res) => {
    const token = req.cookies.refreshToken;

    /* Not sure how I feel about this message */
    if (!token) return res.status(204).json({ message: "Not logged in to begin with "});

    const tokenHash = hashToken(token);

    try {
        await withDBAppUser(null, async (client) => {
            const result = await client.query(
                "DELETE FROM cw_refresh_tokens WHERE token_hash = $1 RETURNING *;",
                [tokenHash]
            );
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Server error" });
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return res.status(200).json({ message: "Logged out" });
});

/*
    This endpoint is run each time the app component is mounted and it checks if the user is currently logged in
*/
apiRouter.get("/me", authenticateUser, async (req, res) => {
    const result = await withDBAppUser(req.user.user_id, async (client) => {
        const result = await client.query(
            "SELECT id, username, role FROM cw_users WHERE id = $1;",
            [req.user.user_id]
        );

        return { rows: result.rowCount, user: result.rows[0] };
    });

    if (result.rows === 0) {
        return res.status(401).json({ error: "Unauthorized" });
    } else {
        return res.status(200).json(result.user);
    }
});

/*
    This endpoint creates a project
*/
apiRouter.post("/project/create", authenticateUser, async (req, res) => {
    try {
        const result = await withDBAppUser(req.user.user_id, async (client) => {
            const result = await client.query(
                `INSERT INTO cw_projects (owner_id, title, description, created_by_id, last_updated_by_id)
                VALUES (
                    $1,
                    'New Project',
                    CONCAT('Created on ', TO_CHAR(CURRENT_DATE, 'Month DD, YYYY'), ' by ', (SELECT username FROM cw_users WHERE id = $1)),
                    $1,
                    $1
                )
                RETURNING *;`,
                [req.user.user_id]
            );

            return result.rows[0];
        });

        return res.status(201).json(result);
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/*
    This endpoint fetches project data from the database given a project id
*/
apiRouter.get("/project/:project_id", authenticateUser, async (req, res) => {
    const { project_id } = req.params;
    const user_id = req.user.user_id;
    
    try {
        const project = await withDBAppUser(user_id, async (client) => {
            const result = await client.query(
                `SELECT * FROM cw_projects WHERE id = $1 AND owner_id = $2;`,
                [project_id, user_id]
            );

            /*
                Query table that holds project permissions.
                User may have permission to access project even if they aren't the owner.
            */

            return result.rows[0];
        });

        if (!project) return res.status(404).json({ error: "Project not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/*
    This endpoint updates a project in the database given a project object
*/
apiRouter.put("/project/:project_id/update", authenticateUser, async (req, res) => {
    const { project_id } = req.params;
    const user_id = req.user.user_id;

    const { setString, values } = parseUpdates(req.body, ["title", "description"]);
    const numValues = values.length;

    try {
        const project = await withDBAppUser(user_id, async (client) => {
            const result = await client.query( /* The owner_id check will need to be removed at some point and replaced with a check to see if the user has permissions to edit the project */
                `UPDATE cw_projects SET ${setString}, last_updated_by_id = $${numValues + 1} WHERE id = $${numValues + 2} AND owner_id = $${numValues + 1} RETURNING *;`,
                [...values, user_id, project_id]
            );

            return result.rows[0];
        });

        if (!project) return res.status(404).json({ error: "Project not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/*
    This endpoint is a default error handler
*/
app.use((err, _req, res, _next) => {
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