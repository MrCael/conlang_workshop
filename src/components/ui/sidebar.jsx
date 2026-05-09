import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

/* Internal Functions */
import { cn } from "../../functions/utils";

function Tooltip({ title, isCollapsed }) {

    var opacity = isCollapsed ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-0";

    return (
        <div className={cn(opacity, "absolute left-15 ml-3 top-1/2 -translate-y-1/2 z-10 bg-violet-500 text-slate-50 text-sm px-3 py-1 rounded-full transition-opacity duration-400 pointer-events-none whitespace-nowrap")}>
            {title}
        </div>
    );
}

export function Sidebar({ getSidebarItems, isCollapsed, setIsCollapsed, tools = false }) {
    const navigate = useNavigate();

    const sidebarItems = getSidebarItems(isCollapsed, setIsCollapsed, navigate);

    return (
        <motion.div
            initial={false}
            animate={{ width: isCollapsed ? 65 : 200 }}
            transition={{ duration: 0.4 }}
            className={cn("flex flex-col bg-violet-400 rounded-4xl origin-left gap-1 py-2.5 text-slate-50", tools ? "-m-0.75" : "")}
        >
            {sidebarItems.map((item, index) => (
                <div key={index} className="relative group mx-2.25" onClick={item.onClick}>
                    <button className="flex items-center px-2.75 py-2.5 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                        <span>
                            <item.Source />
                        </span>
                        <motion.a
                            animate={{
                                opacity: isCollapsed ? 0 : 1,
                                pointerEvents: isCollapsed ? "none" : "auto"
                            }}
                            className="ml-3 whitespace-nowrap font-semibold cursor-pointer"
                        >
                            {item.title}
                        </motion.a>
                    </button>
                    <Tooltip title={item.title} isCollapsed={isCollapsed} />
                </div>
            ))}
        </motion.div>
    );
}