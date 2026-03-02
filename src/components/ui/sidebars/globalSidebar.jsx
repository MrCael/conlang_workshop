import React from "react";

/* External Functions */
import { useState } from "react";
import { Outlet } from "react-router-dom";

/* Internal Components */
import { Sidebar } from "../sidebar"

export function GlobalSidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <main className="flex flex-row">
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
            <Outlet />
        </main>
    );
}