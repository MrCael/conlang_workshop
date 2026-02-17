import React from "react";

/* External Functions */
import { useState } from "react";
import { motion } from "framer-motion";

/* External Components */
import { ChevronLeft, LayoutDashboard, Languages, Anvil, BookOpenText, Earth, Settings } from "lucide-react";
import { Link } from "react-router-dom";

/* Internal Components */
import { Icon as IconButton } from "../ui/icon"

export function Dashboard() {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const navLinks = [
        {
            title: "Dashboard",
            icon: LayoutDashboard,
            href: "#"
        },
        {
            title: "My Languages",
            icon: Languages,
            href: "#"
        },
        {
            title: "Tools",
            icon: Anvil,
            href: "#"
        },
        {
            title: "Documentation",
            icon: BookOpenText,
            href: "#"
        },
        {
            title: "Community",
            icon: Earth,
            href: "#"
        },
        {
            title: "Settings",
            icon: Settings,
            href: "#"
        },
    ];

    function Tooltip({ title }) {
        if (!isCollapsed) return null;

        return (
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-violet-500 text-white text-sm px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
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
                            width: isCollapsed ? 0 : "auto",
                            opacity: isCollapsed ? 0 : 1,
                            pointerEvents: isCollapsed ? "none" : "auto",
                        }}
                        transition={{ duration: 0.4 }}
                        className="overflow-hidden"
                    >
                        <span className="ml-3 whitespace-nowrap">
                            {title}
                        </span>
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
                    animate={{ width: isCollapsed ? 65 : 260 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col bg-violet-400 h-150 rounded-4xl m-2 origin-left gap-2"
                >
                    <motion.div
                        animate={{ rotate: isCollapsed ? -180 : 0 }}
                        transition={{ duration: 0.4 }}
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="m-3 w-fit h-fit justify-self-end cursor-pointer"
                    >
                        <button className="flex items-center p-2 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                            <span>
                                <ChevronLeft />
                            </span>
                        </button>
                        {/* <IconButton Source={ChevronLeft} variant="dashboard" /> */}
                    </motion.div>
                    {navLinks.map((icon, index) => (
                        <SidebarItem key={index} title={icon.title} Source={icon.icon} />
                    ))}
                </motion.div>
                <div></div>
            </div>
        </div>
    );
}