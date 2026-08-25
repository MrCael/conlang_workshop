/* External Functions */
import express from "express";

import { Router } from "express";
import { hash, compare } from "bcryptjs";

/* Default Internal Imports */
import "./config/env.js";
import "./crons.js";

/* Named Internal Imports */
import { withDBAppUser } from "./database/db.js";
import * as utils from "./utils.js";

const app = express();

// The service port. In production the front-end code is statically hosted by the service on the same port.
const port = utils.getPort();

/* This function applies all necessary middleware to the express app */
utils.useMiddleware(app);

app.use((req, res, next) => {
    console.log(req.method, req.originalUrl);
    next();
});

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
                `INSERT INTO cw_users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, role;`,
                [username, email, passwordHash]
            );

            const user = result.rows[0];

            await client.query(
                `INSERT INTO cw_project_filters (user_id) VALUES ($1);`,
                [user.id]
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

        if (err.message === "INVALID_CREDENTIALS") return res.status(401).json({ error: "Username or password is incorrect" });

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
                `DELETE FROM cw_refresh_tokens WHERE token_hash = $1 AND expires_at > NOW() RETURNING *;`,
                [tokenHash]
            );

            if (deleteResult.rows.length === 0) throw new Error("TOKEN_REUSE");

            const roleResult = await client.query(
                `SELECT role FROM cw_users WHERE id = $1;`,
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
                `DELETE FROM cw_refresh_tokens WHERE token_hash = $1 RETURNING *;`,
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

    try {
        const user = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `SELECT id, username, role FROM cw_users WHERE id = $1;`,
                [userId]
            );

            const user = result.rows[0];

            if (!user) throw new Error("UNAUTHORIZED");

            return user;
        });

        return res.status(200).json({ user });
    } catch (err) {
        console.log(err);

        if (err.message === "UNAUTHORIZED") return res.status(401).json({ error: "Unauthorized" });

        return res.status(500).json({ error: "Server error" });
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
    const { ecosystemId, parentNodeId, type, title, description, visibility } = req.body;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `INSERT INTO cw_linguistic_nodes (owner_id, ecosystem_id, parent_node_id, type, title, description, visibility, created_by_id, last_updated_by_id)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)
                RETURNING id, type;`,
                [userId, ecosystemId, parentNodeId, type, title, description, visibility, userId]
            );

            await utils.updateParentLastUpdated(client, userId, parentNodeId, ecosystemId);

            return result.rows[0];
        });

        return res.status(201).json({ project });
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
                `SELECT id, title, description, delete_operation_id IS NOT NULL AS deleted FROM cw_ecosystems WHERE owner_id = $1 AND id = $2;`,
                [userId, ecosystemId]
            );

            /* Will need to join the permissions table later */

            const ecosystem = result.rows[0];

            if (!ecosystem) throw new Error("ASSET_NOT_FOUND");

            const children = await utils.getProjects(userId, { projectType: "linguisticNode", nodeType: "language", ecosystemId, parentId: 0, deleted: ecosystem.deleted });

            return { ...ecosystem, children };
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
                `SELECT id, type, title, description, ecosystem_id AS "ecosystemId", 'linguistic-nodes' AS directory, delete_operation_id IS NOT NULL AS deleted,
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

            let dialects = [];

            const descendants = await utils.getProjects(userId, { projectType: "linguisticNode", nodeType: "language", parentId: nodeId, deleted: node.deleted });
            if (node.type !== "dialect") dialects = await utils.getProjects(userId, { projectType: "linguisticNode", nodeType: "dialect", parentId: nodeId, deleted: node.deleted });

            const path = await utils.getNodePath(client, nodeId, node.ecosystemId);

            return { ...node, descendants, dialects, path };
        });

        return res.status(200).json({ node });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(400).json({ error: "Linguistic node not found" });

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
    const { projectType = null, nodeType = null, ecosystemId = null, parentId = null, visibility = null, deleted, getPath } = req.query;
    const userId = req.user.id;

    try {
        const projects = await utils.getProjects(userId, { projectType, nodeType, ecosystemId, parentId, visibility, deleted: deleted === "true", getPath: getPath === "true" });

        return res.status(200).json({ projects });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint deletes an ecosystem and all its child linguistic nodes given an ecosystem id */
apiRouter.delete("/ecosystems/:ecosystemId", utils.authenticateUser, async (req, res) => {
    const { ecosystemId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const operationId = await utils.createDeleteOperation(client, userId, "ecosystem", ecosystemId);

            /* Delete ecosystem */
            const result = await client.query(
                `UPDATE cw_ecosystems
                SET last_updated_at = NOW(), last_updated_by_id = $1, delete_operation_id = $3
                WHERE owner_id = $1 AND id = $2 AND delete_operation_id IS NULL
                RETURNING id;`,
                [userId, ecosystemId, operationId]
            );

            const ecosystem = result.rows[0];

            if (!ecosystem) throw new Error("ASSET_NOT_FOUND");

            /* Delete all children */
            await client.query(
                `UPDATE cw_linguistic_nodes
                SET last_updated_at = NOW(), last_updated_by_id = $1, delete_operation_id = $3
                WHERE owner_id = $1 AND ecosystem_id = $2 AND delete_operation_id IS NULL;`,
                [userId, ecosystemId, operationId]
            );

            /* Will need to update this later to include projects the user has access to but doesn't own by joining with permissions table */

            return ecosystem;
        });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(404).json({ error: "Ecosystem not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint deletes a linguistic node and all its descendants given a node id */
apiRouter.delete("/linguistic-nodes/:nodeId", utils.authenticateUser, async (req, res) => {
    const { nodeId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const operationId = await utils.createDeleteOperation(client, userId, "linguisticNode", nodeId);

            /* Delete node and all descendants */
            const result = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id FROM cw_linguistic_nodes WHERE id = $1 AND owner_id = $2

                    UNION ALL

                    SELECT n.id FROM cw_linguistic_nodes n JOIN tree t ON t.id = n.parent_node_id WHERE n.delete_operation_id IS NULL
                ), updated AS (
                    UPDATE cw_linguistic_nodes
                    SET last_updated_at = NOW(), last_updated_by_id = $2, delete_operation_id = $3
                    WHERE id IN (SELECT id FROM tree) AND owner_id = $2
                    RETURNING id, parent_node_id AS "parentNodeId", ecosystem_id AS "ecosystemId"
                ) SELECT * FROM updated WHERE id = $1;`,
                [nodeId, userId, operationId]
            );

            /* Will need to update this to select the root project being deleted if the user has permission, not only if they own it */

            const node = result.rows[0];

            if (!node) throw new Error("ASSET_NOT_FOUND");

            await utils.updateParentLastUpdated(client, userId, node.parentNodeId, node.ecosystemId);

            return node;
        });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(404).json({ error: "Linguistic node not found" });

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
                    WHERE ecosystem_id = $1 AND parent_node_id IS NULL AND delete_operation_id IS NULL

                    UNION ALL

                    SELECT n.id, n.parent_node_id AS "parentNodeId", t.depth + 1
                    FROM cw_linguistic_nodes AS n
                    JOIN tree AS t ON t.id = n.parent_node_id
                    WHERE n.delete_operation_id IS NULL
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
                    SELECT id, parent_node_id AS "parentNodeId", ecosystem_id AS "ecosystemId", 0 AS depth FROM cw_linguistic_nodes WHERE id = $1

                    UNION ALL

                    SELECT n.id, n.parent_node_id AS "parentNodeId", n.ecosystem_id AS "ecosystemId", t.depth + 1
                    FROM cw_linguistic_nodes AS n
                    JOIN tree AS t ON t.id = n.parent_node_id
                    WHERE n.delete_operation_id IS NULL
                ) SELECT id, "parentNodeId", "ecosystemId" FROM tree ORDER BY depth;`,
                [nodeId]
            );

            const nodes = tree.rows;

            if (nodes.length === 0) throw new Error("ASSET_NOT_FOUND");

            const node = nodes.find((node) => node.id == nodeId);

            await utils.updateParentLastUpdated(client, userId, node.parentNodeId, node.ecosystemId);

            const idMap = new Map();
            let finalResult;

            /* Loop through nodes in ecosystem */
            for (const node of nodes) {
                const isRoot = node.id == nodeId;
                const newParentId = idMap.has(node.parentNodeId) ? idMap.get(node.parentNodeId) : node.parentNodeId;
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
    const { type = null } = req.query;
    const userId = req.user.id;

    try {
        const nodes = await withDBAppUser(userId, async (client) => {
            const newResult = await client.query(
                `WITH RECURSIVE ranked_nodes AS (
                    SELECT n.*, ROW_NUMBER() OVER (
                        PARTITION BY n.ecosystem_id, n.parent_node_id
                        ORDER BY n.pinned DESC, n.last_updated_at DESC, n.id
                    ) AS sibling_rank
                    FROM cw_linguistic_nodes AS n
                    WHERE n.owner_id = $1 AND n.delete_operation_id IS NULL
                ), tree AS (
                    SELECT r.id, r.type, r.title, r.parent_node_id, r.ecosystem_id, ARRAY[r.sibling_rank] AS sort_path
                    FROM ranked_nodes AS r
                    WHERE r.parent_node_id IS NULL

                    UNION ALL

                    SELECT r.id, r.type, r.title, r.parent_node_id, r.ecosystem_id, t.sort_path || r.sibling_rank
                    FROM ranked_nodes AS r
                    JOIN tree AS t ON t.id = r.parent_node_id
                ) SELECT e.id AS "ecosystemId", e.title AS "ecosystemTitle", t.id AS "nodeId", t.parent_node_id AS "parentNodeId", t.type, t.title AS "nodeTitle", array_length(t.sort_path, 1) - 1 AS depth
                FROM cw_ecosystems AS e
                LEFT JOIN tree AS t ON t.ecosystem_id = e.id
                WHERE e.owner_id = $1 AND e.delete_operation_id IS NULL
                ORDER BY e.pinned DESC, e.last_updated_at DESC, t.sort_path;`,
                [userId]
            );

            /* Update later to include projects user has access to but doesn't own by joining with permissions table */

            return newResult.rows;
        });

        let filteredNodes = [];
        const nodeMap = new Map(nodes.map((node) => [node.nodeId, node]));
        const noTypeFilter = !type;

        /* Adjust depth and remove nodes if needed */
        for (const node of nodes) {
            /* Only consider a node if it should be returned */
            if (noTypeFilter || node.type === type) {
                let depth = 0;
                let parent = nodeMap.get(node.parentNodeId);

                /*
                    Trace up the ancestry and add 1 to the depth for every parent that should be returned
                    Must check 'parent' to exit after a root node is reached, and must check 'parent.nodeId' to stop an infinite loop when there are no nodes in an ecosystem
                    Both checks are necessary, the site will break if either are removed
                */
                while (parent && parent.nodeId) {
                    /* Only increment depth if the current ancestor should be returned */
                    if (noTypeFilter || parent.type === type) depth++;

                    parent = nodeMap.get(parent.parentNodeId);
                }

                node.depth = depth;
                filteredNodes.push(node);
            }
        }

        /* Structure data for group select component */
        const groups = filteredNodes.reduce((accumulator, project) => {
            const ecosystemTitle = project.ecosystemTitle;
            const nodeId = project.nodeId;

            if (!accumulator[ecosystemTitle]) {
                /* If the current ecosystem title doesn't have a group, initialize it as an empty list */
                accumulator[ecosystemTitle] = [];

                /* Add an item for the root of the ecosystem if a dialect is not being created */
                if (type !== "language") accumulator[ecosystemTitle].push({ value: `${project.ecosystemId}:`, label: `Root in ${ecosystemTitle}`, depth: 0 });
            }

            /* If the current project corresponds to a node add it to the list */
            if (nodeId) accumulator[ecosystemTitle].push({ value: `${project.ecosystemId}:${nodeId}`, label: project.nodeTitle, depth: project.depth });

            return accumulator;
        }, {});

        return res.status(200).json({ groups });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoing restores a deleted ecosystem given its id */
apiRouter.patch("/ecosystems/:ecosystemId/restore", utils.authenticateUser, async (req, res) => {
    const { ecosystemId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `WITH old AS (
                    SELECT id, delete_operation_id FROM cw_ecosystems WHERE owner_id = $1 AND id = $2 AND delete_operation_id IS NOT NULL
                ) UPDATE cw_ecosystems AS e
                SET last_updated_at = NOW(), last_updated_by_id = $1, delete_operation_id = NULL
                FROM old
                WHERE e.id = old.id
                RETURNING e.id, old.delete_operation_id AS "deleteOperationId";`,
                [userId, ecosystemId]
            );

            /* Will need to update this later to include projects the user has access to but doesn't own by joining with permissions table */

            const ecosystem = result.rows[0];

            if (!ecosystem) throw new Error("ASSET_NOT_FOUND");

            await client.query(
                `UPDATE cw_linguistic_nodes
                SET last_updated_at = NOW(), last_updated_by_id = $1, delete_operation_id = NULL
                WHERE owner_id = $1 AND ecosystem_id = $2 AND delete_operation_id = $3;`,
                [userId, ecosystemId, ecosystem.deleteOperationId]
            );

            await client.query(
                `DELETE FROM cw_delete_operations WHERE id = $1;`,
                [ecosystem.deleteOperationId]
            );

            return ecosystem;
        });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(404).json({ error: "Ecosystem not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoing restores a deleted linguistic node given its id */
apiRouter.patch("/linguistic-nodes/:nodeId/restore", utils.authenticateUser, async (req, res) => {
    const { nodeId } = req.params;
    const userId = req.user.id;

    try {
        const project = await withDBAppUser(userId, async (client) => {
            /* Restore node and all descendants */
            const result = await client.query(
                `WITH RECURSIVE tree AS (
                    SELECT id, delete_operation_id FROM cw_linguistic_nodes WHERE owner_id = $1 AND id = $2 AND delete_operation_id IS NOT NULL
                    UNION ALL
                    SELECT n.id, n.delete_operation_id
                    FROM cw_linguistic_nodes AS n
                    JOIN tree AS t ON t.id = n.parent_node_id AND t.delete_operation_id = n.delete_operation_id
                    WHERE n.owner_id = $1
                ), updated AS (
                    UPDATE cw_linguistic_nodes AS n
                    SET last_updated_at = NOW(), last_updated_by_id = $1, delete_operation_id = NULL
                    FROM tree AS t
                    WHERE n.id = t.id
                    RETURNING n.id, n.ecosystem_id AS "ecosystemId", n.parent_node_id AS "parentNodeId", t.delete_operation_id AS "deleteOperationId"
                ) SELECT * FROM updated WHERE id = $2;`,
                [userId, nodeId]
            );

            /*
                Will need to update this to select the root project being restored if the user has permission, not only if they own it
                However, this should not restore child projects they don't have access to probably
            */

            const node = result.rows[0];

            if (!node) throw new Error("ASSET_NOT_FOUND");

            /* Define the root project as the restored node. If it is not, the following if statement will reassign the root project */
            let rootProject = node;

            /* Restore all necessary parents */
            if (node.parentNodeId) {
                const ancestorResult = await client.query(
                    `WITH RECURSIVE ancestors AS (
                        SELECT id, parent_node_id, 0 AS level FROM cw_linguistic_nodes WHERE owner_id = $1 AND id = $2 AND delete_operation_id IS NOT NULL

                        UNION ALL
                        
                        SELECT n.id, n.parent_node_id, a.level + 1
                        FROM cw_linguistic_nodes AS n
                        JOIN ancestors AS a ON a.parent_node_id = n.id
                        WHERE n.owner_id = $1 AND n.delete_operation_id IS NOT NULL
                    ), updated AS (
                        UPDATE cw_linguistic_nodes AS n
                        SET last_updated_at = NOW(), last_updated_by_id = $1, delete_operation_id = NULL
                        FROM ancestors AS a
                        WHERE n.id = a.id
                        RETURNING n.id, n.ecosystem_id AS "ecosystemId", n.parent_node_id AS "parentNodeId", a.level AS "ancestorLevel"
                    ) SELECT * FROM updated ORDER BY "ancestorLevel" DESC LIMIT 1;`,
                    [userId, node.parentNodeId]
                );

                const oldest = ancestorResult.rows[0];

                if (oldest) rootProject = oldest;
            }

            /* 
                The following query does one of these two things:
                1. Restore a deleted ecosystem the original resotred project belongs to
                2. Update the last updatd timestamp of the existing project directly parenting the oldest restored node
            */
            let table = rootProject.parentNodeId ? "cw_linguistic_nodes" : "cw_ecosystems";
            let rootParentId = rootProject.parentNodeId ?? rootProject.ecosystemId;

            await client.query(
                `UPDATE ${table}
                SET last_updated_at = NOW(), last_updated_by_id = $1, delete_operation_id = NULL
                WHERE owner_id = $1 AND id = $2;`,
                [userId, rootParentId]
            );

            /* Don't remove the delete operation because there could still be deleted siblings of the restored node that need it */

            return node;
        });

        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);

        if (err.message === "ASSET_NOT_FOUND") return res.status(404).json({ error: "Linguistic node not found" });

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint gets project filters for a user */
apiRouter.get("/project-filters", utils.authenticateUser, async (req, res) => {
    const userId = req.user.id;

    try {
        const filters = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `SELECT type, visibility, deleted FROM cw_project_filters WHERE user_id = $1;`,
                [userId]
            );

            return result.rows[0];
        });

        return res.status(200).json({ filters });
    } catch (err) {
        console.log(err);

        return res.status(500).json({ error: "Server error" });
    }
});

/* This endpoint updates project filters for a user given a filters object */
apiRouter.patch("/project-filters", utils.authenticateUser, async (req, res) => {
    const { type, visibility, deleted } = req.body;
    const userId = req.user.id;

    try {
        const filters = await withDBAppUser(userId, async (client) => {
            const result = await client.query(
                `UPDATE cw_project_filters SET type = $1, visibility = $2, deleted = $3 WHERE user_id = $4 RETURNING type, visibility, deleted;`,
                [type, visibility, deleted, userId]
            );

            return result.rows[0];
        });

        return res.status(200).json({ filters });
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