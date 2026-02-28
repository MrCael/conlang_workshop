import React from "react";

/* External Functions */
import { createContext, useContext, useEffect } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { getMe as apiGetMe, login as apiLogin, logout as apiLogout, signup as apiSignup } from "../../functions/endpoints";

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [userSession, setUserSession] = useImmer({ user: null, loading: true });

    function getMe() {
        try {
            setUserSession(draft => draft.user = apiGetMe().data);
        } catch {
            setUserSession(draft => draft.user = null);
        } finally {
            setUserSession(draft => draft.loading = false);
        }
    }

    function login(username, password) {
        apiLogin(username, password);
        getMe();
    }

    function signup(username, email, password) {
        apiSignup(username, email, password);
        getMe();
    }

    function logout() {
        apiLogout();
        setUserSession(draft => draft.user = null);
    }

    useEffect(() => {
        getMe();
    }, []);

    return (
        <AuthContext.Provider value={{ userSession, login, logout, signup }}>
            {children}
        </AuthContext.Provider>
    );
}