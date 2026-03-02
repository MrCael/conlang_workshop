import React from "react";

/* External Functions */
import { useState } from "react";
import { Outlet } from "react-router-dom";

/* Internal Components */
import { GlobalSidebar } from "../sidebars/globalSidebar"

export function GlobalLayout() {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <main className="flex flex-row">
            <GlobalSidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
            <Outlet />
        </main>
    );
}