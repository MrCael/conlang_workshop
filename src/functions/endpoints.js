import api from "../axios";

/* Internal Functions */
import { parseProjectType, callEndpoint } from "./utils";

/* AUTH ENDPOINTS */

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

/* PROJECT ENDPOINTS */

export function createProjectOfType(type, parent_id = null) {
    const type_id = parseProjectType(type);

    if (!type_id) return { status: 400, data: { error: "Invalid project type" } };

    /*
        If successful, returns the status and a new project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.post, `/projects${parent_id ? `/${parent_id}` : ""}?type_id=${type_id}`);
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

export function getProjectsOfType(type, parent_id = null) {
    const type_id = parseProjectType(type);

    if (!type_id) return { status: 400, data: { error: "Invalid project type" } };

    /*
        If successful, returns the status and a list of project objects
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.get, `/projects${parent_id ? `/${parent_id}/children` : ""}?type_id=${type_id}`);
}

export function deleteProject(project_id) {
    /* Returns the status and a message */
   return callEndpoint(api.delete, `/projects/${project_id}`);
}

export function duplicateProject(project_id) {
    /*
        If successful, returns the status and the new project object
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.post, `/projects/${project_id}/duplicate`);
}