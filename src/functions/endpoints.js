import api from "../axios";

/* Internal Functions */
import { callEndpoint } from "./utils";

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

export function createProject(typeId, title, description) {
    if (!typeId) return { status: 400, data: { error: `Invalid project type: ${typeId}` } };

    /*
        If successful, returns the status and a new project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.post, `/projects`, { typeId, title, description });
}

export function getProject(projectId) {
    /*
        If successful, returns the status and the a project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.get, `/projects/${projectId}`);
}

export function updateProject(projectId, updates) {
    /*
        If successful, returns the status and the updated project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.patch, `/projects/${projectId}`, updates);
}

export function getProjectsOfType(typeId) {
    if (!typeId) return { status: 400, data: { error: `Invalid project type: ${typeId}` } };

    /*
        If successful, returns the status and a list of project objects
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.get, `/projects?type_id=${typeId}`);
}

export function deleteProject(projectId) {
    /* Returns the status and a message */
   return callEndpoint(api.delete, `/projects/${projectId}`);
}

export function duplicateProject(projectId) {
    /*
        If successful, returns the status and the new project object
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.post, `/projects/${projectId}/duplicate`);
}

export async function createSubProject(parentId, parentTypeId, title, description) {
    if (!parentTypeId || parentTypeId > 3) return { status: 400, data: { error: `Projects of type ${parentTypeId} cannot have sub projects` } };

    return callEndpoint(api.post, `/projects/${parentId}`, { type_id: parentTypeId + 1, title, description});
}