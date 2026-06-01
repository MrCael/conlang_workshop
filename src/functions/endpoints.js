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
    This function calls the create project endpoint to create a new project with the given type, parent, title, description, and visibility.
    If successful, returns the status and a new project object.
    If unsuccessful, returns the status and a message.
*/
export async function createProjectApi(projectData) {
    const { typeId, parentId, title, description, visibility } = projectData;
    
    if (typeId < 1 || typeId > 3) return { status: 400, data: { error: `Invalid project type id: ${typeId}` } };
    else if (typeId === 1) return { status: 400, data: { error: `Projects of type ${typeId} cannot have a parent project` } };

    /* Check that if a parent id is provided, it is valid and of the correct type to be a parent */
    if (parentId) {
        const parentProject = await getProjectApi(parentId);
        const apiStatus = parentProject.status;
        const parentTypeId = parentProject.data.project.typeId;

        if (apiStatus !== 200) return { status: apiStatus, data: { error: `Parent project with id ${parentId} not found` } };
        else if ((typeId === 2 && parentTypeId > 2) || (typeId === 3 && parentTypeId !== 2)) return { status: 400, data: { error: `Projects of type ${parentTypeId} cannot parent child project type ${typeId}` } };
    }

    return callEndpoint(api.post, `/projects`, { typeId, parentId: parentId ? parentId : null, title, description, visibility });
}

export async function newCreateProjectApi(projectData) {
    const { type, structure, title, description, visibility } = projectData;

    if (type !== "ecosystem") {
        const [ecosystemId, parentId] = structure.split(":");

        return callEndpoint(api.post, "/linguistic-nodes", { ecosystemId, parentId: parentId ? parentId : null, type, title, description, visibility });
    }
    else return callEndpoint(api.post, "/ecosystems", { title, description, visibility });
}

/*
    This function calls the get project endpoint to get information about a project with the given id.
    If successful, returns the status and the a project object.
    If unsuccessful, returns the status and a message.
*/
export function getProjectApi(projectId) {
    return callEndpoint(api.get, `/projects/${projectId}`);
}

export function newGetProjectApi(projectId, projectType) {
    if (projectType === "ecosystem") return callEndpoint(api.get, `/ecosystems/${projectId}`);
    else if (projectType === "linguisticNode") return callEndpoint(api.get, `/linguistic-nodes/${projectId}`);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

/*
    This function calls the update project endpoint to update a project with the given id with the provided updates object.
    If successful, returns the status and the updated project object.
    If unsuccessful, returns the status and a message.
*/
export function updateProjectApi(projectId, updates) {
    return callEndpoint(api.patch, `/projects/${projectId}`, updates);
}

export function newUpdateProjectApi(projectType, projectId, updates) {
    if (projectType === "ecosystem") return callEndpoint(api.patch, `/ecosystems/${projectId}`, updates);
    else if (projectType === "linguisticNode") return callEndpoint(api.patch, `/linguistic-nodes/${projectId}`, updates);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

/*
    This function calls the get projects endpoint to get a list of projects filtered by the given filters object.
    If successful, returns the status and a list of project objects
    If unsuccessful, returns the status and a message
*/
export async function getProjectsApi(filters) {
    const { typeId, parentId = null, deleted, visibility } = filters;

    if (typeId < 1 || typeId > 4) return { status: 400, data: { error: `Invalid project type id: ${typeId}` } };
    if (visibility < 1 || visibility > 5) return { status: 400, data: { error: `Invalid project visibility id: ${visibility}` } };

    if (parentId) {
        const parentProject = await getProjectApi(parentId);
        const apiStatus = parentProject.status;

        if (apiStatus !== 200) return { status: apiStatus, data: { error: `Parent project with id ${parentId} not found` } };
    }

   return callEndpoint(api.get, `/projects?typeId=${typeId}&deleted=${deleted}&visibility=${visibility}${parentId ? `&parentId=${parentId}` : ''}`);
}

export async function newGetProjectsApi(filters) {
    const { type, ecosystemId = null, parentId = null, visibility, deleted } = filters;
    const queryParams = [];

    if (type === "ecosystem") queryParams.push("projectType=ecosystem");
    else if (["language", "dialect"].includes(type)) {
        queryParams.push("projectType=linguisticNode");
        queryParams.push(`nodeType=${type}`);

        if (ecosystemId) queryParams.push(`ecosystemId=${ecosystemId}`);
        if (parentId !== null) queryParams.push(`parentId=${parentId}`);
    }

    if (visibility !== "all") queryParams.push(`visibility=${visibility}`);

    queryParams.push(`deleted=${deleted}`);

    return callEndpoint(api.get, `/projects?${queryParams.join("&")}`);
}

/*
    This function calls the delete project endpoint to delete a project with the given id.
    Returns the status and a message.
*/
export function deleteProjectApi(projectId) {
   return callEndpoint(api.delete, `/projects/${projectId}`);
}

export function newDeleteProjectApi(projectId, projectType) {
    if (projectType === "ecosystem") return callEndpoint(api.delete, `/ecosystems/${projectId}`);
    else if (projectType === "linguisticNode") return callEndpoint(api.delete, `/linguistic-nodes/${projectId}`);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

/*
    This function calls the duplicate project endpoint to create a copy of a project with the given id.
    If successful, returns the status and the new project object
    If unsuccessful, returns the status and a message
*/
export function duplicateProjectApi(projectId) {
   return callEndpoint(api.post, `/projects/${projectId}/duplicate`);
}

export function newDuplicateProjectApi(projectId, projectType) {
    if (projectType === "ecosystem") return callEndpoint(api.post, `/ecosystems/${projectId}/duplicate`);
    else if (projectType === "linguisticNode") return callEndpoint(api.post, `/linguistic-nodes/${projectId}/duplicate`);
    else return { status: 400, data: { error: `Invalid project type: ${projectType}` } };
}

export async function getLinguisticNodesForDropdownApi() {
    return callEndpoint(api.get, `/linguistic-nodes/meta/dropdown`);
}