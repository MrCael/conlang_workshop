import React from "react";

/* External Functions */
import { Outlet } from "react-router-dom";

/* Internal Components */
import { GlobalSidebar } from "../sidebars/globalSidebar"
import { GlobalLayoutProvider } from "../../contextProviders/globalLayoutProvider";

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