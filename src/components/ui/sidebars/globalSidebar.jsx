import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

/* External Components */
import { ChevronLeft, LayoutDashboard, Languages, Anvil, BookOpenText, Earth, Settings, LibraryBig } from "lucide-react";

/* Internal Functions */
import { cn } from "../../../functions/utils";
import { useGlobalLayout } from "../../../functions/hooks";

function Tooltip({ title }) {
    const { isGlobalSidebarCollapsed } = useGlobalLayout();

    var opacity = isGlobalSidebarCollapsed ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-0";

    return (
        <div className={cn(opacity, "absolute left-15.5 ml-3 top-1/2 -translate-y-1/2 z-10 bg-violet-500 text-white text-sm px-3 py-1 rounded-full transition-opacity duration-400 pointer-events-none whitespace-nowrap")}>
            {title}
        </div>
    );
}

function SidebarItem({ title, to, Source, ...props}) {
    const navigate = useNavigate();

    const { isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed } = useGlobalLayout();

    return (
        <div className="relative group" {...props} onClick={() => navigate(to)}>
            <button aria-label={isGlobalSidebarCollapsed ? title : null} className="flex items-center px-5 py-2 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                <span> {/* This parent keeps the icon from disappearing when I collapse the sidebar, I don't know why. */}
                    <Source />
                </span>
                <motion.span
                    animate={{
                        opacity: isGlobalSidebarCollapsed ? 0 : 1,
                        pointerEvents: isGlobalSidebarCollapsed ? "none" : "auto"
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

export function GlobalSidebar() {
    const { isGlobalSidebarCollapsed, setIsGlobalSidebarCollapsed } = useGlobalLayout();

    const navLinks = [
        { title: "Dashboard", to: "/dashboard", Icon: LayoutDashboard },
        { title: "My Languages", Icon: Languages },
        { title: "Tools", Icon: Anvil },
        { title: "Documentation", Icon: BookOpenText },
        { title: "Resources", Icon: LibraryBig },
        { title: "Community", Icon: Earth },
        { title: "Configuration", Icon: Settings },
        { title: "Editor*", to: "/editor", Icon: Languages}
    ];

    return (
        <motion.div
            initial={false}
            animate={{ width: isGlobalSidebarCollapsed ? 65 : 260 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col bg-violet-400 rounded-4xl origin-left gap-2 py-3 text-white border-3 border-violet-400"
        >
            <div className="relative group" onClick={() => setIsGlobalSidebarCollapsed(!isGlobalSidebarCollapsed)}>
                <button className="flex items-center px-5 py-2 w-full rounded-full hover:bg-violet-500 focus:bg-violet-500 transition-colors duration-250 cursor-pointer outline-none">
                    <motion.span
                        initial={false}
                        animate={{ rotate: isGlobalSidebarCollapsed ? -180 : 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <ChevronLeft />
                    </motion.span>
                    <motion.span
                        animate={{
                            opacity: isGlobalSidebarCollapsed ? 0 : 1,
                            pointerEvents: isGlobalSidebarCollapsed ? "none" : "auto"
                        }}
                        className="ml-3 whitespace-nowrap font-semibold"
                    >
                        Collapse
                    </motion.span>
                </button>
                <Tooltip title="Extend" />
            </div>
            {navLinks.map((icon, index) => (
                <SidebarItem key={index} title={icon.title} to={icon.to} Source={icon.Icon} />
            ))}
        </motion.div>
    );
}