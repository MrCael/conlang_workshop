import React from "react";

/* External Functions */
import { createContext, useContext, useState, useEffect } from "react";

/* Internal Classes */
import { UserSession } from "../../authState";

/* Internal Functions */
import { getMe as apiGetMe, login as apiLogin, logout as apiLogout } from "../../functions/endpoints";

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [userSession, setUserSession] = useState(new UserSession(null));

    function getMe() {
        try {
            setUserSession(userSession.setUser(apiGetMe().data));
        } catch {
            setUserSession(userSession.setUser(null));
        }
    }

    function login(username, password) {
        apiLogin(username, password);
        getMe();
    }

    function logout() {
        apiLogout();
        setUserSession(userSession.setUser(null));
    }

    useEffect(() => {
        getMe();
    }, []);

    return (
        <AuthContext.Provider value={{ userSession, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}