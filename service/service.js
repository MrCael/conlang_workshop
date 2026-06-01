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
                `SELECT id, username, password_hash AS "passwordHash", role FROM cw_users WHERE username = $1;`,
                [username]
            );

            /* Don't tell user that username was incorrect, just that something was */
            if (result.rows.length === 0) throw new Error("INVALID_CREDENTIALS");

            const user = result.rows[0];
            const valid = await compare(password, user.passwordHash);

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
        const { accessToken, refreshToken } = await withDBAppUser(payload.userId, async (client) => {
            const deleteResult = await client.query(
                "DELETE FROM cw_refresh_tokens WHERE token_hash = $1 AND expires_at > NOW() RETURNING *;",
                [tokenHash]
            );

            if (deleteResult.rows.length === 0) throw new Error("TOKEN_REUSE");

            const roleResult = await client.query(
                "SELECT role FROM cw_users WHERE id = $1;",
                [payload.userId]
            );

            const { accessToken, refreshToken } = utils.generateTokens(payload.userId, roleResult.rows[0].role, "user");

            await utils.hashAndStoreRefreshToken(client, refreshToken, payload.userId);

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
    const userId = req.user.id;

    const result = await withDBAppUser(userId, async (client) => {
        const result = await client.query(
            "SELECT id, username, role FROM cw_users WHERE id = $1;",
            [userId]
        );

        return { rows: result.rowCount, user: result.rows[0] };
    });

    if (result.rows === 0) {
        return res.status(401).json({ error: "Unauthorized" });
    } else {
        return res.status(200).json(result.user);
    }
});

/* This endpoint creates a new ecosystem */
apiRouter.post("/ecosystems", utils.authenticateUser, async (req, res) => {
    const { title, description, visibility } = req.body;
    const userId = req.user.id;

    try {
        const ecosystem = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `INSERT INTO cw_ecosystems (owner_id, title, description, visibility, created_by_id, last_updated_by_id)
                VALUES ($1, $2, $3, $4, $1, $1)
                RETURNING *;`,
                [userId, title, description, visibility]
            );

            return result.rows[0];
        });

        return res.status(201).json({ ecosystem });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint creates a new linguistic node given an ecosystem id and an optional parent node id */
apiRouter.post("/linguistic-nodes", utils.authenticateUser, async (req, res) => {
    const { ecosystemId, parentId, type, title, description, visibility } = req.body;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `INSERT INTO cw_linguistic_nodes (owner_id, ecosystem_id, parent_node_id, type, title, description, visibility, created_by_id, last_updated_by_id)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)
                RETURNING id;`,
                [userId, ecosystemId, parentId, type, title, description, visibility, userId]
            );

            return result.rows[0];
        });

        return res.status(201).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint fetches project data from the database given a project id */
apiRouter.get("/projects/:projectId", utils.authenticateUser, async (req, res) => {
    const { projectId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `SELECT id, type_id AS "typeId", parent_id AS "parentId", title, description FROM cw_projects WHERE id = $1 AND owner_id = $2;`,
                [projectId, userId]
            );

            /*
                Add a join on the permissions table.
                User may have permission to access project even if they aren't the owner.
            */

            const project = result.rows[0];

            /* Get project and sub project labels */
            const labels = utils.getProjectTypeLabels(project.typeId);

            /* Get sub projects */
            const childTypeId = project.typeId < 4 ? project.typeId + 1 : null;
            const subProjects = await utils.getProjects(userId, childTypeId, projectId);

            const path = await client.query(
                `WITH RECURSIVE project_path AS (
                    SELECT id, title, parent_id FROM cw_projects WHERE id = $1

                    UNION ALL

                    SELECT p.id, p.title, p.parent_id FROM cw_projects p JOIN project_path pp ON pp.parent_id = p.id
                ) SELECT id, title
                FROM project_path
                ORDER BY id ASC;`,
                [project.parentId]
            );

            return { ...project, labels, subProjects, path: path.rows };
        });

        if (!project) return res.status(404).json({ error: "Project not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint fetchs ecosystem data for the ecosystem view page given an ecosystem id */
apiRouter.get("/ecosystems/:ecosystemId", utils.authenticateUser, async (req, res) => {
    const { ecosystemId } = req.params;
    const userId = req.user.id;

    try {
        const ecosystem = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `SELECT id, title, description FROM cw_ecosystems WHERE owner_id = $1 AND id = $2;`,
                [userId, ecosystemId]
            );

            /* Will need to join the permissions table later */

            const ecosystem = result.rows[0];

            if (!ecosystem) throw new Error("ASSET_NOT_FOUND");

            const children = await client.query(
                `SELECT id, 'linguistic-nodes' AS directory, 'linguisticNode' AS "projectType", title, description, pinned
                FROM cw_linguistic_nodes
                WHERE ecosystem_id = $1 AND parent_node_id IS NULL AND deleted_at IS NULL
                ORDER BY last_updated_at DESC;`,
                [ecosystemId]
            );

            return { ...ecosystem, children: children.rows };
        });

        return res.status(200).json({ ecosystem });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(400).json({ error: "Ecosystem not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint fetches linguistic node data for the linguistic node view page given a node id */
apiRouter.get("/linguistic-nodes/:nodeId", utils.authenticateUser, async (req, res) => {
    const { nodeId } = req.params;
    const userId = req.user.id;

    try {
        const node = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `SELECT id, title, description, ecosystem_id AS "ecosystemId", 'linguistic-nodes' AS directory,
                    CASE
                        WHEN type = 'language' THEN 'Language'
                        WHEN type = 'dialect' THEN 'Dialect'
                    END AS label
                FROM cw_linguistic_nodes WHERE owner_id = $1 AND id = $2`,
                [userId, nodeId]
            );

            /* Will need to join the permissions table later */

            const node = result.rows[0];

            if (!node) throw new Error("ASSET_NOT_FOUND");

            const descendantsResult = await client.query(
                `SELECT id, 'linguistic-nodes' AS directory, 'linguisticNode' AS "projectType", title, description, pinned
                FROM cw_linguistic_nodes
                WHERE type = 'language' AND owner_id = $1 AND parent_node_id = $2 AND deleted_at IS NULL
                ORDER BY last_updated_at DESC`,
                [userId, nodeId]
            );

            const dialectsResult = await client.query(
                `SELECT id, 'linguistic-nodes' AS directory, 'linguisticNode' AS "projectType", title, description, pinned
                FROM cw_linguistic_nodes
                WHERE type = 'dialect' AND owner_id = $1 AND parent_node_id = $2 AND deleted_at IS NULL
                ORDER BY last_updated_at DESC`,
                [userId, nodeId]
            );

            const pathResult = await client.query(
                `WITH RECURSIVE ancestors AS (
                    SELECT id, title, ecosystem_id, parent_node_id FROM cw_linguistic_nodes WHERE id = $1
                    UNION ALL
                    SELECT n.id, n.title, n.ecosystem_id, n.parent_node_id
                    FROM cw_linguistic_nodes AS n
                    JOIN ancestors AS a ON a.parent_node_id = n.id
                ) SELECT path.id, path.title, path.directory FROM (
                    SELECT id, title, NULL AS ecosystem_id, 'ecosystems' AS directory FROM cw_ecosystems WHERE id = $2
                    UNION ALL
                    SELECT id, title, ecosystem_id, 'linguistic-nodes' AS directory FROM ancestors WHERE id != $1
                ) AS path ORDER BY ecosystem_id NULLS FIRST`,
                [nodeId, node.ecosystemId]
            );

            return { ...node, descendants: descendantsResult.rows, dialects: dialectsResult.rows, path: pathResult.rows };
        });

        return res.status(200).json({ node });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(400).json({ error: "Linguistic node not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint updates a project in the database given a update object */
apiRouter.patch("/projects/:projectId", utils.authenticateUser, async (req, res) => {
    const { projectId } = req.params;
    const userId = req.user.id;

    const { setString, values } = utils.parseUpdates(req.body, ["title", "description"]);
    const numValues = values.length;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            /* The owner_id check will need to be removed at some point and replaced with a check to see if the user has permissions to edit the project */
            const result = await client.query(
                `UPDATE cw_projects
                SET ${setString}, last_updated_at = NOW(), last_updated_by_id = $${numValues + 1}
                WHERE id = $${numValues + 2} AND owner_id = $${numValues + 1}
                RETURNING *;`,
                [...values, userId, projectId]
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

/* This endpoint updates an ecosystem given an ecosystem id and an updates object */
apiRouter.patch("/ecosystems/:ecosystemId", utils.authenticateUser, async (req, res) => {
    const { ecosystemId } = req.params;
    const userId = req.user.id;

    const { setString, values } = utils.parseUpdates(req.body, ["title", "description"]);
    const numValues = values.length;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `UPDATE cw_ecosystems
                SET ${setString}, last_updated_at = NOW(), last_updated_by_id = $${numValues + 1}
                WHERE owner_id = $${numValues + 1} AND id = $${numValues + 2}
                RETURNING id;`,
                [...values, userId, ecosystemId]
            );

            return result.rows[0]
        });

        if (!project) return res.status(404).json({ error: "Ecosystem not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint updates a linguistic node given an node id and an updates object */
apiRouter.patch("/linguistic-nodes/:nodeId", utils.authenticateUser, async (req, res) => {
    const { nodeId } = req.params;
    const userId = req.user.id;

    const { setString, values } = utils.parseUpdates(req.body, ["title", "description"]);
    const numValues = values.length;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `UPDATE cw_linguistic_nodes
                SET ${setString}, last_updated_at = NOW(), last_updated_by_id = $${numValues + 1}
                WHERE owner_id = $${numValues + 1} AND id = $${numValues + 2}
                RETURNING id;`,
                [...values, userId, nodeId]
            );

            /* Update with a join on the permissions table when that is made */

            return result.rows[0]
        });

        if (!project) return res.status(404).json({ error: "Linguistic node not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint gets all projects of a given type */
apiRouter.get("/projects", utils.authenticateUser, async (req, res) => {
    const { projectType = null, nodeType = null, parentId = null, visibility = null, deleted } = req.query;
    const userId = req.user.id;

    try {
        const projects = await utils.newGetProjects(userId, { projectType, nodeType, parentId, visibility, deleted: deleted == "true" });

        return res.status(200).json({ projects, labels: { singular: "Ecosystem", plural: "Ecosystems", child: { singular: "Language", plural: "Languages" } } });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint deletes a project and all its children given a project id */
apiRouter.delete("/projects/:projectId", utils.authenticateUser, async (req, res) => {
    const { projectId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id FROM cw_projects WHERE id = $1 AND owner_id = $2

                    UNION ALL

                    SELECT p.id FROM cw_projects p JOIN tree t ON t.id = p.parent_id WHERE p.deleted_at IS NULL
                ), updated as (
                    UPDATE cw_projects
                    SET deleted_at = NOW(), deleted_by_id = $2, last_updated_at = NOW(), last_updated_by_id = $2
                    WHERE id IN (SELECT id FROM tree) AND owner_id = $2
                    RETURNING *
                ) SELECT id, parent_id AS "parentId" FROM updated WHERE id = $1;`,
                [projectId, userId]
            );

            /* Update to account for ecosystems the user has permission to edit */

            const deleted = result.rows[0];

            if (deleted.parentId !== null) await utils.updateParentLastUpdated(client, userId, deleted.parentId);

            return deleted;
        });

        if (!project) return res.status(404).json({ error: "Project not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint deletes an ecosystem and all its child linguistic nodes given an ecosystem id */
apiRouter.delete("/ecosystems/:ecosystemId", utils.authenticateUser, async (req, res) => {
    const { ecosystemId } = req.params;
    const userId = req.user.id;

    const params = [userId, ecosystemId];

    try {
        const project = await withDBAppUser(userId, async (client) => {
            await client.query(
                `UPDATE cw_linguistic_nodes
                SET deleted_at = NOW(), deleted_by_id = $1, last_updated_at = NOW(), last_updated_by_id = $1
                WHERE ecosystem_id = $2 AND deleted_at IS NULL;`,
                params
            );

            const result = await client.query(
                `UPDATE cw_ecosystems
                SET deleted_at = NOW(), deleted_by_id = $1, last_updated_at = NOW(), last_updated_by_id = $1
                WHERE owner_id = $1 AND id = $2 AND deleted_at IS NULL
                RETURNING id;`,
                params
            );

            /* Will need to update this later to include projects the user has access to but doesn't own by joining with permissions table */

            return result.rows[0];
        });

        if (!project) return res.status(404).json({ error: "Ecosystem not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint deletes a linguistic node and all its descendants given a node id */
apiRouter.delete("/linguistic-nodes/:nodeId", utils.authenticateUser, async (req, res) => {
    const { nodeId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id FROM cw_linguistic_nodes WHERE id = $1 AND owner_id = $2

                    UNION ALL

                    SELECT n.id FROM cw_linguistic_nodes n JOIN tree t ON t.id = n.parent_node_id WHERE n.deleted_at IS NULL
                ), updated AS (
                    UPDATE cw_linguistic_nodes
                    SET last_updated_at = NOW(), last_updated_by_id = $2, deleted_at = NOW(), deleted_by_id = $2
                    WHERE id IN (SELECT id FROM tree) AND owner_id = $2
                    RETURNING id
                ) SELECT id FROM updated WHERE id = $1;`,
                [nodeId, userId]
            );

            /* Will need to update this to select the root project being deleted if the user has permission, not only if they own it */

            return result.rows[0];
        });

        if (!project) return res.status(404).json({ error: "Linguistic Node not found" });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint duplicates a project given a project id */
apiRouter.post("/projects/:projectId/duplicate", utils.authenticateUser, async (req, res) => {
    const { projectId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            /* Get full tree with depth for ordering purposes */
            const tree = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id, type, parent_id, title, description, pinned, visibility, 0 AS depth FROM cw_projects WHERE id = $1 AND owner_id = $2

                    UNION ALL

                    SELECT p.id, p.type, p.parent_id, p.title, p.description, p.pinned, p.visibility, t.depth + 1
                    FROM cw_projects p
                    JOIN tree t ON t.id = p.parent_id
                    WHERE p.owner_id = $2 AND p.deleted_at IS NULL
                ) SELECT id, type AS "typeId", parent_id AS "parentId", title, description, pinned, visibility
                FROM tree
                ORDER BY depth ASC;`,
                [projectId, userId]
            );

            if (tree.rowCount === 0) throw new Error("ASSET_NOT_FOUND");

            const nodes = tree.rows;

            /* Mapping: oldId -> newId */
            const idMap = new Map();
            let finalResult;

            /* Insert nodes in order (breadth first) */
            for (const node of nodes) {
                const isRoot = node.id == projectId;
                const newParentId = idMap.has(node.parentId) ? idMap.get(node.parentId) : node.parentId;
                const newTitle = isRoot ? `${node.title} (Copy)` : node.title;

                const insertResult = await client.query(
                    `INSERT INTO cw_projects (owner_id, type, parent_id, title, description, pinned, visibility, created_by_id, last_updated_by_id)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $1, $1)
                    RETURNING *;`,
                    [userId, node.typeId, newParentId, newTitle, node.description, node.pinned, node.visibility]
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

/* This endpoint duplicates an ecosystem given an ecosystem id */
apiRouter.post("/ecosystems/:ecosystemId/duplicate", utils.authenticateUser, async (req, res) => {
    const { ecosystemId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `INSERT INTO cw_ecosystems (owner_id, title, description, pinned, visibility, created_at, created_by_id, last_updated_at, last_updated_by_id)
                SELECT $1, CONCAT(title, ' (Copy)'), description, pinned, visibility, NOW(), $1, NOW(), $1 FROM cw_ecosystems WHERE id = $2
                RETURNING id;`,
                [userId, ecosystemId]
            );

            const newEcosystem = result.rows[0];

            if (!newEcosystem) throw new Error("ASSET_NOT_FOUND");

            /* Select all nodes in ecosystem */
            const tree = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id, parent_node_id AS "parentNodeId", 0 AS depth
                    FROM cw_linguistic_nodes
                    WHERE ecosystem_id = $1 AND parent_node_id IS NULL AND deleted_at IS NULL

                    UNION ALL

                    SELECT n.id, n.parent_node_id AS "parentNodeId", t.depth + 1
                    FROM cw_linguistic_nodes AS n
                    JOIN tree AS t ON t.id = n.parent_node_id
                    WHERE n.deleted_at IS NULL
                ) SELECT id, "parentNodeId" FROM tree ORDER BY depth;`,
                [ecosystemId]
            );

            const nodes = tree.rows;

            /* Only loop through if result was returned */
            if (nodes.length > 0) {
                const idMap = new Map();

                /* Loop through nodes in ecosystem */
                for (const node of nodes) {
                    const newParentId = node.parentNodeId == null ? null : idMap.get(node.parentNodeId);

                    /* Insert new row by selecting info from duplicated row */
                    const insertResult = await client.query(
                        `INSERT INTO cw_linguistic_nodes (owner_id, ecosystem_id, parent_node_id, type, title, description, pinned, visibility, created_at, created_by_id, last_updated_at, last_updated_by_id)
                        SELECT $1, $2, $3, type, title, description, pinned, visibility, NOW(), $1, NOW(), $1 FROM cw_linguistic_nodes WHERE id = $4
                        RETURNING id;`,
                        [userId, newEcosystem.id, newParentId, node.id]
                    );

                    /* Store mapping for children to access */
                    idMap.set(node.id, insertResult.rows[0].id);
                }
            }

            return newEcosystem;
        });

        return res.status(201).json({ project });
    } catch (err) {
        console.log(err);

        if (err.message == "ASSET_NOT_FOUND") res.status(404).json({ error: "Project not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint duplicates a linguistic node given a node id */
apiRouter.post("/linguistic-nodes/:nodeId/duplicate", utils.authenticateUser, async (req, res) => {
    const { nodeId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const tree = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id, parent_node_id AS "parentNodeId", 0 AS depth FROM cw_linguistic_nodes WHERE id = $1

                    UNION ALL

                    SELECT n.id, n.parent_node_id AS "parentNodeId", t.depth + 1
                    FROM cw_linguistic_nodes AS n
                    JOIN tree AS t ON t.id = n.parent_node_id
                    WHERE n.deleted_at IS NULL
                ) SELECT id, "parentNodeId" FROM tree ORDER BY depth;`,
                [nodeId]
            );

            const nodes = tree.rows;

            if (nodes.length === 0) throw new Error("ASSET_NOT_FOUND");

            const idMap = new Map();
            let finalResult;

            /* Loop through nodes in ecosystem */
            for (const node of nodes) {
                const isRoot = node.id == nodeId;
                const newParentId = node.parentNodeId == null ? null : idMap.get(node.parentNodeId);
                const copyText = isRoot ? " (Copy)" : "";

                /* Insert new row by selecting info from duplicated row */
                const insertResult = await client.query(
                    `INSERT INTO cw_linguistic_nodes (owner_id, ecosystem_id, parent_node_id, type, title, description, pinned, visibility, created_at, created_by_id, last_updated_at, last_updated_by_id)
                    SELECT $1, ecosystem_id, $2, type, CONCAT(title, $3::text), description, pinned, visibility, NOW(), $1, NOW(), $1 FROM cw_linguistic_nodes WHERE id = $4
                    RETURNING id;`,
                    [userId, newParentId, copyText, node.id]
                );

                const newNode = insertResult.rows[0];

                if (isRoot) finalResult = newNode

                /* Store mapping for children to access */
                idMap.set(node.id, newNode.id);
            }

            return finalResult;
        });

        return res.status(201).json({ project });
    } catch (err) {
        console.log(err);

        if (err.message == "ASSET_NOT_FOUND") res.status(404).json({ error: "Project not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint gets a list of linguistic nodes grouped by ecosystem for a dropdown menu when creating a new language node */
apiRouter.get("/linguistic-nodes/meta/dropdown", utils.authenticateUser, async (req, res) => {
    const userId = req.user.id;

    try {
        const projects = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `SELECT e.id AS "ecosystemId", e.title AS "ecosystemTitle", n.id AS "nodeId", n.title AS "nodeTitle"
                FROM cw_ecosystems e
                LEFT JOIN cw_linguistic_nodes n ON n.ecosystem_id = e.id AND n.owner_id = $1 AND n.deleted_at IS NULL
                WHERE e.owner_id = $1 AND e.deleted_at IS NULL
                ORDER BY e.pinned DESC, e.last_updated_at DESC, n.pinned DESC NULLS LAST, n.last_updated_at DESC NULLS LAST;`,
                [userId]
            );

            /* Update later to include projects user has access to but doesn't own by joining with permissions table */

            return result.rows;
        });

        const groups = projects.reduce((accumulator, project) => {
            const ecosystemTitle = project.ecosystemTitle;
            const nodeId = project.nodeId;

            if (!accumulator[ecosystemTitle]) accumulator[ecosystemTitle] = [{ value: `${project.ecosystemId}:`, label: `Root in ${ecosystemTitle}` }];

            if (nodeId) accumulator[ecosystemTitle].push({ value: `${project.ecosystemId}:${nodeId}`, label: project.nodeTitle });

            return accumulator;
        }, {});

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
    return res.sendFile("index.html", { root: "public" });
});

/* This endpoint listens for api calls */
app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});