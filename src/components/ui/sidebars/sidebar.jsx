import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

/* Internal Components */
import { SidebarItem } from "./sidebarItem";

/* Internal Functions */
import { cn } from "../../../functions/utils";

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
                <SidebarItem key={index} title={item.title} tooltipTitle={item.tooltipTitle} onClick={item.onClick} Source={item.Source} isCollapsed={isCollapsed} animate={item.animate} />
            ))}
        </motion.div>
    );
}