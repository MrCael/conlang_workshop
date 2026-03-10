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
            <div className="flex flex-row flex-1 min-h-0 m-2 gap-2">
                <GlobalSidebar />
                <Outlet />
            </div>
        </GlobalLayoutContext.Provider>
    );
}