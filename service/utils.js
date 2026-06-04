/* External Functions */
import jwt from "jsonwebtoken";
import crypto from "crypto";
import cookieParser from "cookie-parser";
import cors from "cors";

import { json, static as static_ } from "express";

/* Internal Constants */
import { env } from "./config/env.js";

/* Internal Functions */
import { withDBAppUser, withDBServiceUser } from "./database/db.js";

/* This function applies all necessary middleware to a given app */
export function useMiddleware(app) {
    /* This middleware enables JSON body parsing */
    app.use(json());

    /* This middleware automatically parses cookies sent from the browser */
    app.use(cookieParser());

    /* This middleware serves up front-end static content hosting */
    app.use(static_("public"));

    /* This middleware enables cors to allow frontend to send cookies with axios */
    app.use(cors({
        origin: "http://localhost:5173", // Frontend url with port
        credentials: true // Allow cookies to be sent
    }));
}

/* This export function generates an access token and a refresh token */
export function generateTokens(userId, role) {
    const accessToken = jwt.sign(
        { userId, role },
        env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        { userId },
        env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
}

/* This export function hashes and stores a refresh token in the database */
export async function hashAndStoreRefreshToken(client, refreshToken, userId) {
    const refreshTokenHash = hashToken(refreshToken);

    await client.query(
        `INSERT INTO cw_refresh_tokens (user_id, token_hash, expires_at)
        VALUES ($1, $2, NOW() + INTERVAL '7 days');`,
        [userId, refreshTokenHash]
    );
}

/* This export function sends an access token and a refresh token to the browser */
export function setTokens(res, accessToken, refreshToken) {
    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
}

/* This export function uses the access token in the browser to authenticate the user */
export function authenticateUser(req, res, next) {
    const token = req.cookies.accessToken;

    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
        const { userId, role } = verifyToken(token, "access");
        req.user = { id: userId, role };
        next();
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }
}

/* This export function returns a hashed token for storage */
export function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

/* This export function takes an update object and converts it into a string for a database query */
export function parseUpdates(updates, allowedColumns) {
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

/* This export function validates that a user has a specific role */
export function authorizeRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role) return res.status(401).json({ error: "Forbidden" });

        next();
    };
}

/* This function verifies a token and returns the payload if the token is valid, otherwise it throws an error */
export function verifyToken(token, type) {
    try {
        return jwt.verify(token, env[type === "access" ? "JWT_ACCESS_SECRET" : "JWT_REFRESH_SECRET"]);
    } catch {
        throw new Error("Invalid token");
    }
}

/* This funcion returns the port number the service should listen on */
export function getPort() {
    return env.PORT;
}

export async function getNodePath(client, nodeId, ecosystemId) {
    const result = await client.query(
        `WITH RECURSIVE ancestors AS (
            SELECT id, title, parent_node_id, 0 AS depth FROM cw_linguistic_nodes WHERE id = $1
            UNION ALL
            SELECT n.id, n.title, n.parent_node_id, a.depth + 1
            FROM cw_linguistic_nodes AS n
            JOIN ancestors AS a ON a.parent_node_id = n.id
        ) SELECT path.id, path.title, path.directory FROM (
            SELECT id, title, 'ecosystems' AS directory, NULL AS depth FROM cw_ecosystems WHERE id = $2
            UNION ALL
            SELECT id, title, 'linguistic-nodes' AS directory, depth FROM ancestors WHERE id != $1
        ) AS path ORDER BY depth DESC NULLS FIRST`,
        [nodeId, ecosystemId]
    );

    return result.rows;
}

export async function getProjects(userId, { projectType = null, nodeType = null, ecosystemId = null, parentId = null, visibility = null, deleted = false, getPath = false } = {}) {
    const params = [userId];
    const queries = [];

    const noParent = parentId === null;

    if (!noParent) parentId = Number(parentId);
    
    /* Build Ecosystem Query */
    const includeEcosystems = projectType !== "linguisticNode" && !nodeType && noParent && !ecosystemId;

    if (includeEcosystems) {
        const ecosystemFilters = ["e.owner_id = $1", `e.delete_operation_id IS ${deleted ? "NOT NULL" : "NULL"}`];

        /* Possibly move this to a separate funtion */
        if (visibility) {
            params.push(visibility);
            ecosystemFilters.push(`e.visibility = $${params.length}`);
        }

        queries.push(
            `SELECT
                e.id,
                NULL AS "ecosystemId",
                'ecosystems' AS directory,
                'ecosystem' AS "projectType",
                NULL AS "nodeType",
                'Ecosystem' AS label,
                e.title,
                e.description,
                e.pinned,
                e.last_updated_at AS "lastUpdatedAt",
                u.username AS "lastUpdatedByUsername",
                e.delete_operation_id IS NOT NULL AS deleted
            FROM cw_ecosystems e
            LEFT JOIN cw_users u ON u.id = e.last_updated_by_id
            WHERE ${ecosystemFilters.join(" AND ")}`
        );
    }

    /* Build Linguistic Node Query */
    const includeLinguisticNodes = projectType !== "ecosystem";

    if (includeLinguisticNodes) {
        const linguisticNodeFilters = ["l.owner_id = $1", `l.delete_operation_id IS ${deleted ? "NOT NULL" : "NULL"}`];

        if (visibility) {
            params.push(visibility);
            linguisticNodeFilters.push(`l.visibility = $${params.length}`);
        }

        if (nodeType) {
            params.push(nodeType);
            linguisticNodeFilters.push(`l.type = $${params.length}`);
        }

        if (ecosystemId) {
            params.push(ecosystemId);
            linguisticNodeFilters.push(`l.ecosystem_id = $${params.length}`);
        }

        if (parentId) {
            params.push(parentId);
            linguisticNodeFilters.push(`l.parent_node_id = $${params.length}`);
        } else if (parentId === 0) {
            linguisticNodeFilters.push(`l.parent_node_id IS NULL`);
        }

        queries.push(
            `SELECT
                l.id,
                l.ecosystem_id AS "ecosystemId",
                'linguistic-nodes' AS directory,
                'linguisticNode' AS "projectType",
                l.type AS "nodeType",
                CASE l.type
                    WHEN 'language' THEN 'Language'
                    WHEN 'dialect' THEN 'Dialect'
                END AS label,
                l.title,
                l.description,
                l.pinned,
                l.last_updated_at AS "lastUpdatedAt",
                u.username AS "lastUpdatedByUsername",
                l.delete_operation_id IS NOT NULL AS deleted
            FROM cw_linguistic_nodes l
            LEFT JOIN cw_users u ON u.id = l.last_updated_by_id
            WHERE ${linguisticNodeFilters.join(" AND ")}`
        );
    }

    const finalQuery = `
        SELECT * FROM (
            ${queries.join("\nUNION ALL\n")}
        ) AS projects
        ORDER BY array_position(ARRAY['language', 'dialect'], "nodeType") NULLS FIRST, pinned DESC, "lastUpdatedAt" DESC;
    `;

    const projects = await withDBAppUser(userId, async (client) => {
        const result = await client.query(finalQuery, params);

        const projects = result.rows;

        /* Add a path attribute to each object. Add an empty path for ecosystems */
        projects.map(async (project) => {
            project.path = !getPath || !project.ecosystemId ? [] : await getNodePath(client, project.id, project.ecosystemId);

            return project;
        });

        return projects;
    });

    return projects;
}

/* This function updates a parent project's last updated fields given a database client, userId, nodeId, and ecosystemId */
export async function updateParentLastUpdated(client, userId, nodeId, ecosystemId) {
    const table = nodeId ? "cw_linguistic_nodes" : "cw_ecosystems";
    const parentId = nodeId ? nodeId : ecosystemId;

    await client.query(
        `UPDATE ${table} SET last_updated_at = NOW(), last_updated_by_id = $1 WHERE id = $2`,
        [userId, parentId]
    );
}

/* This function creates a delete operation to be used by delete project endpoints */
export async function createDeleteOperation(client, userId, rootType, rootId) {
    const result = await client.query(
        `INSERT INTO cw_delete_operations (performed_by_id, root_project_type, root_project_id)
        VALUES ($1, $2, $3) RETURNING id;`,
        [userId, rootType, rootId]
    );

    return result.rows[0].id;
}

/* This function is a cron job that deletes expired refresh tokens from the database */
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

/* This function is a cron job that deletes delete operations that are not referenced by any projects */
export async function deleteOrphanedDeleteOperations() {
    try {
        const rowsDeleted = await withDBServiceUser(async (client) => {
            const result = await client.query(
                `DELETE FROM cw_delete_operations AS o
                WHERE NOT EXISTS (
                    SELECT 1 FROM cw_ecosystems AS e WHERE e.delete_operation_id = o.id
                ) AND NOT EXISTS (
                    SELECT 1 FROM cw_linguistic_nodes AS n WHERE n.delete_operation_id = o.id
                );`
            );
            
            return result.rowCount;
        });

        console.log(`[CRON] Deleted ${rowsDeleted} orphaned delete operations`);
    } catch (err) {
        console.error("[CRON] Failed to delete orphaned delete operations:", err);
    }
}