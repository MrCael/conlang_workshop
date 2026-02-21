import React from "react";

/* External Functions */
import { motion } from "framer-motion";

export function PopoverMenu({ state, children, ...props }) {
    return (
        <motion.div
            className="absolute top-[88%] right-1 rounded-3xl bg-slate-50 border border-slate-200 px-4 py-3 whitespace-nowrap overflow-hidden"
            initial={false}
            animate={{
                height: state ? "auto" : 0,
                opacity: state ? 1 : 0
            }}
            transition={{ duration: 0.1 }}
            {...props}
        >
            {children}
        </motion.div>
    );
}