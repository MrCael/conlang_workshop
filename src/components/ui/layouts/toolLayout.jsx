import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";
import { useState, createContext, useEffect } from "react";

/* Internal Functions */
import { useGlobalLayout } from "../../../functions/hooks";

/* Internal Components */
import { ToolSidebar } from "../sidebars/toolSidebar";
import { ToolLayoutProvider } from "../../contextProviders/toolLayoutProvider";

export const ToolLayoutContext = createContext();

export function ToolLayout() {
    const { setIsGlobalSidebarCollapsed } = useGlobalLayout();

    useEffect(() => {
        setIsGlobalSidebarCollapsed(true);
    }, []);
    
    return (
        <ToolLayoutProvider>
            <div className="flex-1 flex flex-row rounded-4xl border-3 border-violet-400">
                <ToolSidebar />
                <Outlet />
            </div>
        </ToolLayoutProvider>
    );
}