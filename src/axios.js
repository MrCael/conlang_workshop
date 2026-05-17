import axios from "axios";

/*
    Create a custom axios instance to handle general requests
*/
const api = axios.create({
  baseURL: "/api", // Backend url with port. I'm not including the port to allow vite to proxy correctly.
  withCredentials: true // Allow cookies to be sent
});

/*
    Create a custom axios instance to handle exclusiely refress requests
*/
const refreshClient = axios.create({
  baseURL: "/api", // Backend url with port. I'm not including the port to allow vite to proxy correctly.
  withCredentials: true // Allow cookies to be sent
});

/*
    These endpoints should not trigger a refresh when returning an error code
*/
const noRefreshEndpoints = ["/refresh", "/login"];

/*
    This interceptor calls the refresh endpoint and re-calls the rejected endpoint on 401 error
*/
api.interceptors.response.use(
    (response) => response, // If the request succeeded, don't do anything
    async (error) => { // If the request threw an error, do the following
        const originalRequest = error.config; // Save the original request

        // Check that the error code is 401, the original request hasn't been re-called, and the original request is not /refresh
        if (error.response.status === 401 && !originalRequest?._retry && !noRefreshEndpoints.some((endpoint) => originalRequest.url.includes(endpoint))) {
            originalRequest._retry = true; // Tell the program the original request is being re-called

            try {
                await refreshClient.post("/refresh"); // Call the refresh endpoint
                return api(originalRequest); // Re-call the original request
            } catch (err) {
                return Promise.reject(err); // If the refresh and re-call threw and error, pass the error through
            }
        }

        return Promise.reject(error); // If error code wasn't 401, pass the error through like normal
    }
);

/*
    Export custom axios instance
*/
export default api;