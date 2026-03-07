import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";
import { useState, createContext, useEffect } from "react";

/* Internal Functions */
import { ToolSidebar } from "../sidebars/toolSidebar";
import { useGlobalLayout } from "../../../functions/hooks";

export const ToolLayoutContext = createContext();

export function ToolLayout() {
    const [isToolSidebarCollapsed, setIsToolSidebarCollapsed] = useState(false);

    const { setIsGlobalSidebarCollapsed } = useGlobalLayout();

    useEffect(() => {
        setIsGlobalSidebarCollapsed(true);

        return () => {
            setIsGlobalSidebarCollapsed(false);
        }
    }, []);
    
    return (
        <ToolLayoutContext.Provider value={{ isToolSidebarCollapsed, setIsToolSidebarCollapsed }}>
            <div className="flex-1 flex flex-row rounded-4xl border-3 border-violet-400">
                <ToolSidebar />
                <Outlet />
            </div>
        </ToolLayoutContext.Provider>
    );
}