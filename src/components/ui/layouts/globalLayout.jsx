import React from "react";

/* External Functions */
import { useState, createContext } from "react";
import { Outlet } from "react-router-dom";

/* Internal Components */
import { GlobalSidebar } from "../sidebars/globalSidebar"

export const GlobalLayoutContext = createContext();

export function GlobalLayout() {
    const [isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed] = useState(false);

    return (
        <GlobalLayoutContext.Provider value={{ isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed }}>
            <main className="flex flex-row m-2 gap-2">
                <GlobalSidebar />
                <Outlet />
            </main>
        </GlobalLayoutContext.Provider>
    );
}