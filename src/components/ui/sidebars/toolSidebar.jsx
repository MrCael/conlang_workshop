import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* External Components */
import { Sparkle, ChevronLeft } from "lucide-react";

/* Internal Functions */
import { cn } from "../../../functions/utils";
import { useToolLayout } from "../../../functions/hooks";

function Tooltip({ title }) {
    const { isToolSidebarCollapsed } = useToolLayout();

    var opacity = isToolSidebarCollapsed ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-0";

    return (
        <div className={cn(opacity, "absolute left-16 ml-3 top-1/2 -translate-y-1/2 bg-violet-500 text-white text-sm px-3 py-1 rounded-full transition-opacity duration-400 pointer-events-none whitespace-nowrap")}>
            {title}
        </div>
    );
}

function SidebarItem({ title, Source, ...props}) {
    const { isToolSidebarCollapsed, setIsToolSidebarCollapsed } = useToolLayout();
    
    return (
        <div className="relative group" {...props} onClick={() => setIsToolSidebarCollapsed(false)}>
            <button aria-label={isToolSidebarCollapsed ? title : null} className="flex items-center px-5 py-2 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                <span> {/* This parent keeps the icon from disappearing when I collapse the sidebar, I don't know why. */}
                    <Source />
                </span>
                <motion.span
                    animate={{
                        opacity: isToolSidebarCollapsed ? 0 : 1,
                        pointerEvents: isToolSidebarCollapsed ? "none" : "auto"
                    }}
                    className="ml-3 whitespace-nowrap font-semibold"
                >
                    {title}
                </motion.span>
            </button>
            <Tooltip title={title} />
        </div>
    );
}

export function ToolSidebar() {
    const { isToolSidebarCollapsed, setIsToolSidebarCollapsed } = useToolLayout();

    const navLinks = [
        { title: "Word Generator", Icon: Sparkle }
    ];

    return (
        <motion.div
            initial={false}
            animate={{ width: isToolSidebarCollapsed ? 70 : 200 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col bg-violet-400 py-3 rounded-3xl origin-left gap-2 text-white border-r-3 border-violet-400"
        >
            <div className="relative group" onClick={() => setIsToolSidebarCollapsed(!isToolSidebarCollapsed)}>
                <button className="flex items-center px-5 py-2 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                    <motion.span
                        initial={false}
                        animate={{ rotate: isToolSidebarCollapsed ? -180 : 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <ChevronLeft />
                    </motion.span>
                    <motion.span
                        animate={{
                            opacity: isToolSidebarCollapsed ? 0 : 1,
                            pointerEvents: isToolSidebarCollapsed ? "none" : "auto"
                        }}
                        className="ml-3 whitespace-nowrap font-semibold"
                    >
                        Collapse
                    </motion.span>
                </button>
                <Tooltip title="Extend" />
            </div>
            {navLinks.map((icon, index) => (
                <SidebarItem key={index} title={icon.title} Source={icon.Icon} />
            ))}
        </motion.div>
    );
}