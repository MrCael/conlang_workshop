import React from "react";

/* External Functions */
import { useState, createContext, useEffect } from "react";

export const GlobalLayoutContext = createContext();

export function GlobalLayoutProvider({ children }) {
    /* Set sidebar to value in localStorage, and expanded if that field doesn't exist */
    const [isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed] = useState(() => {
        const saved = localStorage.getItem("global_sidebar_collapsed");
        return saved !== null ? JSON.parse(saved) : false;
    });

    useEffect(() => {
        localStorage.setItem("global_sidebar_collapsed", JSON.stringify(isGlobalSidebarCollapsed));
    }, [isGlobalSidebarCollapsed]);

    return (
        <GlobalLayoutContext.Provider value={{ isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed }}>
            {children}
        </GlobalLayoutContext.Provider>
    );
}