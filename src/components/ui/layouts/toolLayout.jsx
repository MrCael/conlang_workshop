import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";
import { useState, createContext } from "react";

/* Internal Functions */
import { ToolSidebar } from "../sidebars/toolSidebar";

export const ToolLayoutContext = createContext();

export function ToolLayout() {
    const [isToolSidebarCollapsed, setIsToolSidebarCollapsed] = useState(false);
    
    return (
        <ToolLayoutContext.Provider value={{ isToolSidebarCollapsed, setIsToolSidebarCollapsed }}>
            <div className="border-3 rounded-4xl border-violet-400 w-full">
                <ToolSidebar />
                <Outlet />
            </div>
        </ToolLayoutContext.Provider>
    );
}