import React from "react";

/* External Functions */
import { createContext, useContext, useState, useEffect } from "react";

/* Internal Functions */
import api from "./axios";
import { getMe as apiGetMe, login as apiLogin, logout as apiLogout } from "../../functions/endpoints";

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    function getMe() {
        try {
            setUser(apiGetMe().data);
        } catch {
            setUser(null);
        }
    }

    function login(credentials) {
        apiLogin(credentials);
        getMe();
    }

    function logout() {
        apiLogout();
        setUser(null);
    }

    useEffect(() => {
        getMe();
    }, []);

    useEffect(() => {
        setIsAuthenticated(!!user);
    }, [user]);

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}