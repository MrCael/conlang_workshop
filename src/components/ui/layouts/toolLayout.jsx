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
            <div className="flex-1 flex flex-row border-3 rounded-4xl border-violet-400">
                <ToolSidebar />
                <Outlet />
            </div>
        </ToolLayoutContext.Provider>
    );
}