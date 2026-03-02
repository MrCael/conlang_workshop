import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";
import { useState } from "react";

export function ToolSidebar() {
    const [isToolSidebarCollapsed, setIsToolSidebarCollapsed] = useState(false);
    
    return (
        <div>
            {/* code */}
            <Outlet />
        </div>
    );
}