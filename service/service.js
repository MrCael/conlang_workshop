/* External Functions */
import express from "express";

import { Router } from "express";
import { hash, compare } from "bcryptjs";

/* Default Internal Imports */
import "./config/env.js";
import "./crons/crons.js";

/* Named Internal Imports */
import { withDBAppUser } from "./database/db.js";
import * as utils from "./utils.js";

const app = express();

// The service port. In production the front-end code is statically hosted by the service on the same port.
const port = utils.getPort();

/* This function applies all necessary middleware to the express app */
utils.useMiddleware(app);

/* Create router for service endpoints */
var apiRouter = Router();
app.use(`/api`, apiRouter);

/* This endpoint creates a user upon signup and returns the correct error if one is thrown */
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

/* This endpoint logs in an existing user and returns an error if given credentials are incorrect */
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

            const { accessToken, refreshToken } = utils.generateTokens(user.id, user.role);

            await utils.hashAndStoreRefreshToken(client, refreshToken, user.id);

            return { accessToken, refreshToken, user: { id: user.id, username: user.username, role: user.role} };
        });
        
        utils.setTokens(res, accessToken, refreshToken);

        return res.status(200).json(user);
    } catch (err) {
        console.log(err);

        if (err.message === "INVALID_CREDENTIALS") return res.status(401).json({ error: "Invalid credentials" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint refreshes the refresh token and generates a new access token */
apiRouter.post("/refresh", async (req, res) => {
    const token = req.cookies.refreshToken;
    let payload;

    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
        payload = utils.verifyToken(token, "refresh");
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }

    const tokenHash = utils.hashToken(token);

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

            const { accessToken, refreshToken } = utils.generateTokens(payload.user_id, roleResult.rows[0].role, "user");

            await utils.hashAndStoreRefreshToken(client, refreshToken, payload.user_id);

            return { accessToken, refreshToken };
        });

        utils.setTokens(res, accessToken, refreshToken);

        return res.status(200).json({ message: "Refresh completed" });
    } catch (err) {
        console.error(err);

        if (err.message === "TOKEN_REUSE") return res.status(401).json({ error: "Token reuse detected" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint deletes the refresh token from the database and removes access and refresh tokens from browser cookies */
apiRouter.post("/logout", async (req, res) => {
    const token = req.cookies.refreshToken;

    /* Not sure how I feel about this message */
    if (!token) return res.status(204).json({ message: "Not logged in to begin with "});

    const tokenHash = utils.hashToken(token);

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

/* This endpoint is run each time the app component is mounted and it checks if the user is currently logged in */
apiRouter.get("/me", utils.authenticateUser, async (req, res) => {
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

/* This endpoint creates a new project of a given type with an optional parent and returns the project object if successful */
apiRouter.post("/projects{/:parent_id}", utils.authenticateUser, async (req, res) => {
    const { parent_id = null } = req.params;
    const { type_id, title, description } = req.body;
    const user_id = req.user.user_id;

    try {
        const project = await withDBAppUser(req.user.user_id, async (client) => {
            const result = await client.query(
                `INSERT INTO cw_projects (owner_id, type, parent_id, title, description, created_by_id, last_updated_by_id)
                VALUES ($1, $2, $3, $4, $5, $1, $1)
                RETURNING *;`,
                [user_id, type_id, parent_id, title, description]
            );

            if (parent_id !== null) await utils.updateParentLastUpdated(client, user_id, parent_id);

            return result.rows[0];
        });

        return res.status(201).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint fetches project data from the database given a project id */
apiRouter.get("/projects/:project_id", utils.authenticateUser, async (req, res) => {
    const { project_id } = req.params;
    const user_id = req.user.user_id;
    
    try {
        const project = await withDBAppUser(user_id, async (client) => {
            const result = await client.query(
                `SELECT *
                FROM cw_projects
                WHERE id = $1 AND owner_id = $2;`,
                [project_id, user_id]
            );

            /*
                Add a join on the permissions table.
                User may have permission to access project even if they aren't the owner.
            */

            const project = result.rows[0];

            /* Get project and sub project labels */
            const labels = utils.getProjectTypeLabels(project.type);

            /* Get sub projects */
            const child_type_id = project.type < 4 ? project.type + 1 : null;
            const sub_projects = await utils.getProjects(user_id, child_type_id, project_id);

            const path = await client.query(
                `WITH RECURSIVE project_path AS (
                    SELECT id, title, parent_id
                    FROM cw_projects
                    WHERE id = $1

                    UNION ALL

                    SELECT p.id, p.title, p.parent_id
                    FROM cw_projects p
                    JOIN project_path pp ON pp.parent_id = p.id
                ) SELECT *
                FROM project_path
                ORDER BY id ASC;`,
                [project.parent_id]
            );

            return { ...project, labels, sub_projects, path: path.rows };
        });

        if (!project) return res.status(404).json({ error: "Project not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint updates a project in the database given a update object */
apiRouter.patch("/projects/:project_id", utils.authenticateUser, async (req, res) => {
    const { project_id } = req.params;
    const user_id = req.user.user_id;

    const { setString, values } = utils.parseUpdates(req.body, ["title", "description"]);
    const numValues = values.length;

    try {
        const project = await withDBAppUser(user_id, async (client) => {
            /* The owner_id check will need to be removed at some point and replaced with a check to see if the user has permissions to edit the project */
            const result = await client.query(
                `UPDATE cw_projects
                SET ${setString}, last_updated_at = NOW(), last_updated_by_id = $${numValues + 1}
                WHERE id = $${numValues + 2} AND owner_id = $${numValues + 1}
                RETURNING *;`,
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

/* This endpoint gets all projects of a given type */
apiRouter.get("/projects", utils.authenticateUser, async (req, res) => {
    const { type_id, deleted, visibility } = req.query;
    const user_id = req.user.user_id;

    try {
        const projects = await utils.getProjects(user_id, type_id, null, deleted, visibility);
        const labels = utils.getProjectTypeLabels(type_id);

        return res.status(200).json({ projects, labels });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint deletes a project and all its children given a project id */
apiRouter.delete("/projects/:project_id", utils.authenticateUser, async (req, res) => {
    const { project_id } = req.params;
    const user_id = req.user.user_id;

    try {
        const project = await withDBAppUser(user_id, async (client) => {
            const result = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id
                    FROM cw_projects
                    WHERE id = $1

                    UNION ALL

                    SELECT p.id
                    FROM cw_projects p
                    JOIN tree t ON t.id = p.parent_id
                    WHERE p.deleted = FALSE
                ), updated as (
                    UPDATE cw_projects
                    SET deleted = TRUE, deleted_at = NOW(), deleted_by_id = $2, last_updated_at = NOW(), last_updated_by_id = $2
                    WHERE id IN (SELECT id FROM tree) AND owner_id = $2
                    RETURNING *
                ) SELECT *
                FROM updated
                WHERE id = $1;`,
                [project_id, user_id]
            );

            const deleted = result.rows[0];

            if (deleted.parent_id !== null) await utils.updateParentLastUpdated(client, user_id, deleted.parent_id);

            return deleted;
        });

        if (!project) return res.status(404).json({ error: "Project not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint duplicates a project given a project id */
apiRouter.post("/projects/:project_id/duplicate", utils.authenticateUser, async (req, res) => {
    const { project_id } = req.params;
    const user_id = req.user.user_id;

    try {
        const project = await withDBAppUser(user_id, async (client) => {
            /* Get full tree with depth for ordering purposes */
            const tree = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id, type, parent_id, title, description, pinned, visibility, 0 AS depth
                    FROM cw_projects
                    WHERE id = $1 AND owner_id = $2

                    UNION ALL

                    SELECT p.id, p.type, p.parent_id, p.title, p.description, p.pinned, p.visibility, t.depth + 1
                    FROM cw_projects p
                    JOIN tree t ON t.id = p.parent_id
                    WHERE p.owner_id = $2 AND p.deleted = FALSE
                ) SELECT *
                FROM tree
                ORDER BY depth ASC;`,
                [project_id, user_id]
            );

            if (tree.rowCount === 0) throw new Error("ASSET_NOT_FOUND");

            const nodes = tree.rows;

            /* Mapping: old_id -> new_id */
            const idMap = new Map();
            let finalResult;

            /* Insert nodes in order (breadth first) */
            for (const node of nodes) {
                const isRoot = node.id == project_id;
                const newParentId = idMap.has(node.parent_id) ? idMap.get(node.parent_id) : node.parent_id;
                const newTitle = isRoot ? `${node.title} (Copy)` : node.title;

                const insertResult = await client.query(
                    `INSERT INTO cw_projects (owner_id, type, parent_id, title, description, pinned, visibility, created_by_id, last_updated_by_id)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $1, $1)
                    RETURNING *;`,
                    [user_id, node.type, newParentId, newTitle, node.description, node.pinned, node.visibility]
                );

                const newRow = insertResult.rows[0];

                /* If the current node corresponds to the root project, assign it to the return variable */
                if (isRoot) finalResult = newRow;

                /* Store mapping for children to access */
                idMap.set(node.id, newRow.id);
            }

            return finalResult;
        });

        return res.status(201).json({ project });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(404).json({ error: "Project not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

apiRouter.get("/projects/meta/dropdown", utils.authenticateUser, async (req, res) => {
    const user_id = req.user.user_id;

    try {
        const projects = await withDBAppUser(user_id, async (client) => {
            const result = await client.query(
                `SELECT id, title,
                    CASE
                        WHEN type = 1 THEN 'Ecosystems'
                        WHEN type = 2 THEN 'Families'
                        WHEN type = 3 THEN 'Languages'
                    END AS plural_type
                FROM cw_projects
                WHERE owner_id = $1 AND type < 4 AND deleted = FALSE
                ORDER BY type ASC, last_updated_at DESC;`,
                [user_id]
            );

            /* Update later to include projects user has access to but doesn't own by joining with permissions table */

            return result.rows;
        });

        const groups = [];

        for (const project of projects) {
            const group = groups.find(group => group.label === project.plural_type);

            if (!group) groups.push({ label: project.plural_type, options: [{ label: project.title, value: project.id }] });
            else group.options.push({ label: project.title, value: project.id });
        }

        return res.status(200).json({ groups });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint is a default error handler */
app.use((err, _req, res, _next) => {
    return res.status(500).send({ type: err.name, message: err.message });
});

/* This endpoint returns the application's default page if the path is unknown */
app.use((_req, res) => {
    res.sendFile("index.html", { root: "public" });
});

/* This endpoint listens for api calls */
app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});