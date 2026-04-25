import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* Internal Functions */
import { cn } from "../../../functions/utils";

/* Internal Components */
import { SidebarIcon } from "./sidebarIcon";

function Tooltip({ title, isCollapsed }) {

    var opacity = isCollapsed ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-0";

    return (
        <div className={cn(opacity, "absolute left-15 ml-3 top-1/2 -translate-y-1/2 z-10 bg-violet-500 text-slate-50 text-sm px-3 py-1 rounded-full transition-opacity duration-400 pointer-events-none whitespace-nowrap")}>
            {title}
        </div>
    );
}

export function SidebarItem({ title, tooltipTitle = title, onClick, Source, isCollapsed, animate = false, ...props}) {
    return (
        <div className="relative group mx-2.25" onClick={onClick} {...props}>
            <button className="flex items-center px-2.75 py-2.5 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                <SidebarIcon isCollapsed={isCollapsed} animate={animate}>
                    <Source />
                </SidebarIcon>
                <motion.a
                    animate={{
                        opacity: isCollapsed ? 0 : 1,
                        pointerEvents: isCollapsed ? "none" : "auto"
                    }}
                    className="ml-3 whitespace-nowrap font-semibold cursor-pointer"
                >
                    {title}
                </motion.a>
            </button>
            <Tooltip title={tooltipTitle} isCollapsed={isCollapsed} />
        </div>
    );
}