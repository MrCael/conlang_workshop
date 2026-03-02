import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";
import { useState } from "react";

/* Internal Functions */
import { ToolSidebar } from "../sidebars/toolSidebar";

export function ToolSidebar() {
    const [isToolSidebarCollapsed, setIsToolSidebarCollapsed] = useState(false);
    
    return (
        <div>
            <ToolSidebar />
            <Outlet />
        </div>
    );
}