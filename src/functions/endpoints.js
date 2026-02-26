import api from "../axios";

export const login = (username, password) => {
    return api.post("/login", { username, password });
};

export const signup = (username, email, password) => {
    return api.post("/signup", { username, email, password });
};

export const logout = () => {
    return api.post("/logout");
};

export const getMe = async (navigate) => {
    return api.get("/me");
};