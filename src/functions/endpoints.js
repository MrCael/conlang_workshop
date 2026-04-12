import api from "../axios";

/*
    This function calls and endpoint with a specified method and body content.
    In the case of a get method, the body param is a default object with an empty params attribute.

    If the request succeedes, it returns the response.
    If the reqeust doesn't succeed, it catches the error and returns the response attached to the error (this is necessary because I'm using axios).
*/
async function callEndpoint(method, endpoint, body = { params: {} }) {
    try {
        const response = await method(endpoint, body);
        return response;
    } catch (err) {
        return err.response;
    }
}

export function login(username, password) {
    /*  Returns the status and a message */
    return callEndpoint(api.post, "/login", { username, password });
}

export function signup(username, email, password) {
    /*
        If successful, returns the status and a message
        If unsuccessful, returns the status and an object containing the invalid field and a message
    */
    return callEndpoint(api.post, "/signup", { username, email, password });
}

export function logout() {
    /* Returns the status and a message */
    return callEndpoint(api.post, "/logout", {});
}

export function getMe() {
    /*
        If successful, returns the status and a user object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.get, "/me");
}

export function createProjectOfType(type) {
    let endpoint;

    if (type === "ecosystem") endpoint = "/ecosystems";
    else if (type === "family") endpoint = "/families";
    else if (type === "language") endpoint = "/languages";
    else if (type === "dialect") endpoint = "/dialects";
    else return { status: 400, data: { message: "Invalid project type" } };

    /*
        If successful, returns the status and a new project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.post, endpoint);
}

export function getProject(project_id) {
    /*
        If successful, returns the status and the a project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.get, `/projects/${project_id}`);
}

export function updateProject(project_id, updates) {
    /*
        If successful, returns the status and the updated project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.patch, `/projects/${project_id}`, updates);
}

export function getProjects() {
    /*
        If successful, returns the status and a list of project objects
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.get, "/projects");
}

export function deleteProject(project_id) {
    /* Returns the status and a message */
   return callEndpoint(api.delete, `/projects/${project_id}`);
}

export function getFamilies(project_id) {
    /*
        If successful, returns the status and a list of family objects
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.get, `/projects/${project_id}/families`);
}