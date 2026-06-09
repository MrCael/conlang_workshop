import React from "react";

/* External Functions */
import { createContext, useEffect, useCallback } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { getMeApi, loginApi, logoutApi, signupApi } from "../../functions/endpoints";

export const UserContext = createContext();

export function UserProvider({ children }) {
    const [userSession, setUserSession] = useImmer({ user: null, loading: true });

    const getMe = useCallback(async () => {
        try {
            const response = await getMeApi();
            const user = response.status === 200 ? response.data : null;

            setUserSession({ user: user, loading: false });
        } catch (err) {
            console.log(err);

            setUserSession({ user: null, loading: false });
        }
    }, []);

    const login = useCallback(async (username, password) => {
        const response = await loginApi(username, password);

        if (response.status === 200)  setUserSession({ user: response.data, loading: false });

        return response;
    }, []);

    const signup = useCallback(async (username, email, password) => {
        const response = await signupApi(username, email, password);

        if (response.status === 201)  setUserSession({ user: response.data, loading: false });

        return response;
    }, []);

    const logout = useCallback(async () => {
        await logoutApi();

        setUserSession((draft) => {
            draft.user = null;
        });
    }, []);

    const runGetMe = useCallback(async () => {
        await getMe();
    }, []);

    useEffect(() => {
        runGetMe();
    }, []);

    return (
        <UserContext.Provider value={{ userSession, login, logout, signup }}>
            {children}
        </UserContext.Provider>
    );
}