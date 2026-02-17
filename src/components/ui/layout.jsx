import React from "react";

/* External Functions */
import { useState } from "react";
import { motion } from "framer-motion";
import { Outlet } from "react-router-dom";

/* External Components */
import { ChevronLeft, LayoutDashboard, Languages, Anvil, BookOpenText, Earth, Settings } from "lucide-react";

/* Internal Functions */
import { cn } from "../utils";

export function Layout() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isToggleHovered, setIsToggleHovered] = useState(false);

    const navLinks = [
        {
            title: "Dashboard",
            Icon: LayoutDashboard
        },
        {
            title: "My Languages",
            Icon: Languages
        },
        {
            title: "Tools",
            Icon: Anvil
        },
        {
            title: "Documentation",
            Icon: BookOpenText
        },
        {
            title: "Community",
            Icon: Earth
        },
        {
            title: "Settings",
            Icon: Settings
        },
    ];

    function Tooltip({ title }) {
        var opacity = isCollapsed ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-0";

        return (
            <div className={cn(opacity, "absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-violet-500 text-white text-sm px-3 py-1 rounded-full transition-opacity duration-400 pointer-events-none whitespace-nowrap")}>
                {title}
            </div>
        );
    }

    function SidebarItem({ title, Source, ...props}) {
        return (
            <div className="relative group" {...props} onClick={() => setIsCollapsed(false)}>
                <button className="flex items-center px-5 py-2 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                    <span> {/* This parent keeps the icon from disappearing when I collapse the sidebar, I don't know why. */}
                        <Source />
                    </span>
                    <motion.span
                        animate={{
                            opacity: isCollapsed ? 0 : 1,
                            pointerEvents: isCollapsed ? "none" : "auto"
                        }}
                        className="ml-3 whitespace-nowrap"
                    >
                        {title}
                    </motion.span>
                </button>
                <Tooltip title={title} />
            </div>
        );
    }

    return (
        <div className="flex flex-col text-white">
            <div className="flex flex-row">
                <motion.div
                    initial={false}
                    animate={{ width: isCollapsed ? 65 : 260 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col bg-violet-400 h-150 rounded-4xl m-2 origin-left gap-2 pt-3"
                >
                    <div className="relative group" onClick={() => setIsCollapsed(!isCollapsed)}>
                        <button className="flex items-center px-5 py-2 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                            <motion.span
                                initial={false}
                                animate={{ rotate: isCollapsed ? -180 : 0 }}
                                transition={{ duration: 0.4 }}
                            >
                                <ChevronLeft />
                            </motion.span>
                            <motion.span
                                animate={{
                                    opacity: isCollapsed ? 0 : 1,
                                    pointerEvents: isCollapsed ? "none" : "auto"
                                }}
                                className="ml-3 whitespace-nowrap"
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
                <Outlet />
            </div>
        </div>
    );
}