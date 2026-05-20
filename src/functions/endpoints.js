import api from "../axios";

/* Internal Functions */
import { callEndpoint } from "./utils";

/* AUTH ENDPOINTS */

export function loginApi(username, password) {
    /*  Returns the status and a message */
    return callEndpoint(api.post, "/login", { username, password });
}

export function signupApi(username, email, password) {
    /*
        If successful, returns the status and a message
        If unsuccessful, returns the status and an object containing the invalid field and a message
    */
    return callEndpoint(api.post, "/signup", { username, email, password });
}

export function logoutApi() {
    /* Returns the status and a message */
    return callEndpoint(api.post, "/logout", {});
}

export function getMeApi() {
    /*
        If successful, returns the status and a user object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.get, "/me");
}

/* PROJECT ENDPOINTS */

export async function createProjectApi(typeId, parentId, title, description, visibility) {
    if (typeId < 1 || typeId > 4) return { status: 400, data: { error: `Invalid project type id: ${typeId}` } };

    if (parentId) {
        const parentObject = await getProjectApi(parentId);
        
        if (parentObject.status !== 200) return { status: parentObject.status, data: { error: `Parent project with id ${parentId} not found` } };
        else if (parentObject.data.project.type !== typeId - 1) return { status: 400, data: { error: `Parent project type ${parentObject.data.project.type} cannot parent child project type ${typeId}` } };
        /* The above check will need to change once project structure changes to allow languages to serve as both languages and families */
    }

    /*
        If successful, returns the status and a new project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.post, `/projects`, { type_id: typeId, parent_id: parentId ? parentId : null, title, description, visibility });
}

export function getProjectApi(projectId) {
    /*
        If successful, returns the status and the a project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.get, `/projects/${projectId}`);
}

export function updateProjectApi(projectId, updates) {
    /*
        If successful, returns the status and the updated project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.patch, `/projects/${projectId}`, updates);
}

export function getProjectsApi(filters) {
    if (filters.typeId < 1 || filters.typeId > 5) return { status: 400, data: { error: `Invalid project type id: ${filters.typeId}` } };
    if (filters.visibility < 1 || filters.visibility > 5) return { status: 400, data: { error: `Invalid project visibility id: ${filters.visibility}` } };

    /*
        If successful, returns the status and a list of project objects
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.get, `/projects?type_id=${filters.typeId}&deleted=${filters.deleted}&visibility=${filters.visibility}`);
}

export function deleteProjectApi(projectId) {
    /* Returns the status and a message */
   return callEndpoint(api.delete, `/projects/${projectId}`);
}

export function duplicateProjectApi(projectId) {
    /*
        If successful, returns the status and the new project object
        If unsuccessful, returns the status and a message
    */
   return callEndpoint(api.post, `/projects/${projectId}/duplicate`);
}

export async function createSubProjectApi(parentId, parentTypeId, title, description) {
    if (!parentTypeId || parentTypeId > 3) return { status: 400, data: { error: `Projects of type ${parentTypeId} cannot have sub projects` } };

    /*
        If successful, returns the status and a new project object
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.post, `/projects/${parentId}`, { type_id: parentTypeId + 1, title, description});
}

export async function getProjectsForDropdownApi(typeId) {
    if (!typeId || typeId < 2 || typeId > 4) return { status: 400, data: { error: `Project type ${typeId} cannot have a parent project` } };

    /*
        If successful, returns a list of project ids and titles
        If unsuccessful, returns the status and a message
    */
    return callEndpoint(api.get, `/projects/meta/dropdown?parent_type_id=${typeId - 1}`);
}