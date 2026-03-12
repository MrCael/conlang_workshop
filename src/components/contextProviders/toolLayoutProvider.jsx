import React from "react";

/* External Functions */
import { useState, createContext } from "react";

export const ToolLayoutContext = createContext();

export function ToolLayoutProvider({ children }) {
    const [isToolSidebarCollapsed, setIsToolSidebarCollapsed] = useState(false);

    return (
        <ToolLayoutContext.Provider value={{ isToolSidebarCollapsed, setIsToolSidebarCollapsed }}>
            {children}
        </ToolLayoutContext.Provider>
    );
}