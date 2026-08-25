import api from "../axios";

/* Internal Functions */
import { callEndpoint } from "./utils";

/* AUTH ENDPOINTS */

/*
    This function calls the login endpoint with the given username and password.
    If successful, it returns the status and a message.
    If unsuccessful, it returns the status and a message.
*/
export function loginApi(username, password) {
    return callEndpoint(api.post, "/login", { username, password });
}

/*
    This function calls the signup endpoint with the given username, email, and password.
    If successful, returns the status and a message.
    If unsuccessful, returns the status and an object containing the invalid field and a message.
*/
export function signupApi(username, email, password) {
    return callEndpoint(api.post, "/signup", { username, email, password });
}

/* This function calls the logout endpoint and returns the status and a message */
export function logoutApi() {
    return callEndpoint(api.post, "/logout", {});
}

/*
    This function calls the get me endpoint to get information about the current user.
    If successful, returns the status and a user object.
    If unsuccessful, returns the status and a message.
*/
export function getMeApi() {
    return callEndpoint(api.get, "/me");
}

/* PROJECT ENDPOINTS */

/*
    This function calls the create project endpoint to create a new project with the given type, structure, title, description, and visibility.
    If successful, returns the status and a new project object.
    If unsuccessful, returns the status and a message.
*/
export async function createProjectApi(projectData) {
    const { type, structure, title, description, visibility } = projectData;

    if (type !== "ecosystem") {
        const [ecosystemId, parentNodeId] = structure.split(":");

        return callEndpoint(api.post, "/linguistic-nodes", { ecosystemId, parentNodeId: parentNodeId ? parentNodeId : null, type, title, description, visibility });
    }
    else return callEndpoint(api.post, "/ecosystems", { title, description, visibility });
}

/*
    This function calls either the get ecosystem or get linguistic nodes endpoint to get information about a project with the given id and type.
    If successful, returns the status and the a project object.
    If unsuccessful, returns the status and a message.
*/

export function getProjectApi(projectType, projectId) {
    if (projectType === "ecosystem") return callEndpoint(api.get, `/ecosystems/${projectId}`);
    else if (projectType === "linguisticNode") return callEndpoint(api.get, `/linguistic-nodes/${projectId}`);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

/*
    This function calls either the update ecosystem or update linguistic nodes endpoint to update a project with the given id, type, and updates object.
    If successful, returns the status and the updated project object.
    If unsuccessful, returns the status and a message.
*/
export function updateProjectApi(projectType, projectId, updates) {
    if (projectType === "ecosystem") return callEndpoint(api.patch, `/ecosystems/${projectId}`, updates);
    else if (projectType === "linguisticNode") return callEndpoint(api.patch, `/linguistic-nodes/${projectId}`, updates);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

/*
    This function calls the get projects to get a list of projects filtered by the given filters object.
    If successful, returns the status and a list of project objects
    If unsuccessful, returns the status and a message
*/
export async function getProjectsApi(filters) {
    const { type, ecosystemId = null, parentId = null, visibility = "all", deleted = false, getPath = false } = filters;
    const params = {};

    if (type === "ecosystem") params["projectType"] = "ecosystem";
    else if (["language", "dialect"].includes(type)) {
        params["projectType"] = "linguisticNode";
        params["nodeType"] = type;

        if (ecosystemId) params["ecosystemId"] = ecosystemId;
        if (parentId !== null) params["parentId"] = parentId;
    }

    if (visibility !== "all") params["visibility"] = visibility;

    params["deleted"] = deleted;
    params["getPath"] = getPath;

    return callEndpoint(api.get, "/projects", { params });
}

/*
    This function calls either the delete ecosystem or the delete linguistic nodes endpoint to delete a project with the given id and type.
    Returns the status and a message.
*/
export function deleteProjectApi(projectType, projectId) {
    if (projectType === "ecosystem") return callEndpoint(api.delete, `/ecosystems/${projectId}`);
    else if (projectType === "linguisticNode") return callEndpoint(api.delete, `/linguistic-nodes/${projectId}`);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

/*
    This function calls either the duplicate ecosystem or the duplicate linguistic nodes endpoint to create a copy of a project with the given id and type.
    If successful, returns the status and the new project object
    If unsuccessful, returns the status and a message
*/
export function duplicateProjectApi(projectType, projectId) {
    if (projectType === "ecosystem") return callEndpoint(api.post, `/ecosystems/${projectId}/duplicate`);
    else if (projectType === "linguisticNode") return callEndpoint(api.post, `/linguistic-nodes/${projectId}/duplicate`);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

export async function getLinguisticNodesForDropdownApi(type) {
    const params = {};

    if (type === "dialect") params["type"] = "language";

    return callEndpoint(api.get, "/linguistic-nodes/meta/dropdown", { params });
}

export async function restoreProjectApi(projectType, projectId) {
    if (projectType === "ecosystem") return callEndpoint(api.patch, `/ecosystems/${projectId}/restore`);
    else if (projectType === "linguisticNode") return callEndpoint(api.patch, `/linguistic-nodes/${projectId}/restore`);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

export async function getProjectFiltersApi() {
    return callEndpoint(api.get, "/project-filters");
}

export async function updateProjectFiltersApi(filters) {
    return callEndpoint(api.patch, "/project-filters", filters);
}