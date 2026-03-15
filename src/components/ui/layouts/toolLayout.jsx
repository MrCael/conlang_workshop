import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";
import { useEffect } from "react";

/* Internal Functions */
import { useGlobalLayout, useToolLayout } from "../../../functions/hooks";
import { getToolsSidebarItems } from "../../../functions/utils";

/* Internal Components */
import { ToolLayoutProvider } from "../../contextProviders/toolLayoutProvider";
import { Sidebar } from "../sidebars/sidebar";

function ToolSidebar() {
    const { isToolSidebarCollapsed, setIsToolSidebarCollapsed } = useToolLayout();
    
    return (
        <Sidebar getSidebarItems={getToolsSidebarItems} isCollapsed={isToolSidebarCollapsed} setIsCollapsed={setIsToolSidebarCollapsed} tools />
    );
}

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