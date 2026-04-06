import React from "react";

/* External Functions */
import { createContext, useEffect } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { getMe as getMeApi, login as loginApi, logout as logoutApi, signup as signupApi } from "../../functions/endpoints";

export const UserContext = createContext();

export function UserProvider({ children }) {
    const [userSession, setUserSession] = useImmer({ user: null, loading: true });

    async function getMe() {
        const response = await getMeApi();
        const user = response.status === 200 ? response.data : null;

        setUserSession({ user: user, loading: false });
    }

    async function login(username, password) {
        const response = await loginApi(username, password);

        if (response.status === 200) {
            setUserSession({ user: response.data, loading: false });
        }

        return response;
    }

    async function signup(username, email, password) {
        const response = await signupApi(username, email, password);

        if (response.status === 201) {
            setUserSession({ user: response.data, loading: false });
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
        <UserContext.Provider value={{ userSession, login, logout, signup }}>
            {children}
        </UserContext.Provider>
    );
}