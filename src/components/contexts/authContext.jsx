import React from "react";

/* External Functions */
import { createContext, useContext, useEffect } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { getMe as getMeApi, login as loginApi, logout as logoutApi, signup as signupApi } from "../../functions/endpoints";

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [userSession, setUserSession] = useImmer({ user: null, loading: true });

    async function getMe() {
        try {
            const response = await getMeApi();

            setUserSession((draft) => { draft.user = response.data });
        } catch {
            setUserSession((draft) => { draft.user = null });
        } finally {
            setUserSession((draft) => { draft.loading = false });
        }
    }

    async function login(username, password) {
        const response = await loginApi(username, password);

        if (response.status === 200) {
            await getMe();
        }

        return response;
    }

    async function signup(username, email, password) {
        const response = await signupApi(username, email, password);

        if (response.status === 201) {
            await getMe();
        }

        return response;
    }

    async function logout() {
        await logoutApi();
        setUserSession((draft) => { draft.user = null });
    }

    useEffect(() => {
        async function runGetMe() {
            await getMe();
        }

        runGetMe();
    }, []);

    return (
        <AuthContext.Provider value={{ userSession, login, logout, signup }}>
            {children}
        </AuthContext.Provider>
    );
}