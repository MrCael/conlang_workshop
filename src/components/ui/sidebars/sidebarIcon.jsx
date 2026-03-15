import React from "react";

/* External Functions */
import { motion } from "framer-motion";

export function SidebarIcon({ isCollapsed, animate = false, children }) {

    return (
        <motion.span
            initial={false}
            animate={animate ? { rotate: isCollapsed ? -180 : 0 } : undefined}
            transition={{ duration: 0.4 }}
        >
            {children}
        </motion.span>
    );
}