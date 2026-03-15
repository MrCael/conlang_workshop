import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";

/* Internal Functions */
import { useGlobalLayout } from "../../../functions/hooks";
import { getGlobalSidebarItems } from "../../../functions/utils";

/* Internal Components */
import { GlobalLayoutProvider } from "../../contextProviders/globalLayoutProvider";
import { Sidebar } from "../sidebars/sidebar";

function GlobalSidebar() {
    const { isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed } = useGlobalLayout();

    return (
        <Sidebar getSidebarItems={getGlobalSidebarItems} isCollapsed={isGlobalSidebarCollapsed} setIsCollapsed={setIsGlobalSidebarCollapsed} />
    );
}

export function GlobalLayout() {
    return (
        <GlobalLayoutProvider>
            <div className="flex flex-row flex-1 min-h-0 m-2 gap-2">
                <GlobalSidebar />
                <Outlet />
            </div>
        </GlobalLayoutProvider>
    );
}