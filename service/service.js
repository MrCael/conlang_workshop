/* Default External Imports */
import cookieParser from "cookie-parser";
import express from "express";

/* Named External Imports */
import { json, static as static_, Router } from "express";
import { hash, compare } from "bcryptjs";
import { v4 } from "uuid";

/* Internal Imports */
import { pool } from "./database/db.js";

const app = express();

const authCookieName = "token";

// The service port. In production the front-end code is statically hosted by the service on the same port.
const port = process.argv.length > 2 ? process.argv[2] : 4000;

/*
    This function creates a user with a hashed password and saves them in the database
*/
// async function createUser(userName, email, password) {
//     const passwordHash = await hash(password, 10);

//     const user = {
//         userName: userName,
//         email: email,
//         password: passwordHash,
//         token: v4(),
//     };

//     await DB.addUser(user);
//     return user;
// }

// setAuthCookie in the HTTP response
function setAuthCookie(res, authToken) {
  res.cookie(authCookieName, authToken, {
    maxAge: 1000 * 60 * 60 * 24 * 365,
    secure: true,
    httpOnly: true,
    sameSite: "strict",
  });
}

// Middleware to verify that the user is authorized to call an endpoint
const verifyAuth = async (req, res, next) => {
    const user = await DB.getUser(req.cookies[authCookieName]);
    if (user) {
        req.user = user;
        next();
    } else {
        res.status(401).send({ msg: "Unauthorized" });
    }
};

// JSON body parsing using built-in middleware
app.use(json());

// Use the cookie parser middleware for tracking authentication tokens
app.use(cookieParser());

// Serve up the front-end static content hosting
app.use(static_("public"));

// Router for service endpoints
var apiRouter = Router();
app.use(`/api`, apiRouter);

apiRouter.get("/cookie", async (req, res) => {
    const user = await DB.getUser(req.cookies[authCookieName]);
    res.send({ userName: user ? user.userName : null });
});

/*
    This endpoint creates a user upon signup and returns the correct error if one is thrown
*/
apiRouter.post("/signup", async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const passwordHash = await hash(password, 10);

        await pool.query(
            `INSERT INTO cw_users (username, email, password_hash)
            VALUES ($1, $2, $3)`,
            [username, email, passwordHash]
        );

        res.status(201).json({ message: "User created" });
    } catch (err) {
        if (err.code === "23505") {            
            if (err.constraint === "cw_users_username_key") {
                return res.status(400).json({ field: "username", error: "Username already taken" });
            }
            
            if (err.constraint == "cw_users_email_key") {
                return res.status(400).json({ field: "email", error: "Email already registered" });
            }
        }

        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

// GetAuth login an existing user
apiRouter.post("/auth/login", async (req, res) => {
    const user = await DB.getUserByUserName(req.body.userName);
    if (user) {
        if (await compare(req.body.password, user.password)) {
            user.token = v4();
            setAuthCookie(res, user.token);
            DB.updateUser(user);
            res.send({ userName: user.userName });
            return;
        }
    }
    res.status(401).send({ msg: "Unauthorized" });
});

// DeleteAuth logout a user
apiRouter.delete("/auth/logout", async (req, res) => {
    const user = await DB.getUser(req.cookies[authCookieName]);
    if (user) {
        delete user.token;
        DB.updateUser(user);
    }
    res.clearCookie(authCookieName);
    res.status(204).end();
});

// Default error handler
app.use(function (err, _req, res, _next) {
    res.status(500).send({ type: err.name, message: err.message });
});

// Return the application"s default page if the path is unknown
app.use((_req, res) => {
    res.sendFile("index.html", { root: "public" });
});

app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});