import React from "react";

/* External Functions */
import { useState, createContext } from "react";

export const GlobalLayoutContext = createContext();

export function GlobalLayoutProvider({ children }) {
    const [isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed] = useState(false);

    return (
        <GlobalLayoutContext.Provider value={{ isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed }}>
            {children}
        </GlobalLayoutContext.Provider>
    );
}