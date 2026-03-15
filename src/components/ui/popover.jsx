import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* Internal Components */
import { Icon as IconButton } from "./icon";

/* Internal Functions */
import { useOnClickOutside } from "../../functions/hooks";

export function Popover({ data, ...props }) {
    const menu = data.menu;

    const ref = useOnClickOutside(() => {
        menu.setShown(false);
    });

    return (
        <div className="relative" {...props}>
            <IconButton ref={ref} Source={data.Source} sourceClass={data.sourceClass} size={30} strokeWidth={1.75} onClick={() => menu.setShown(!menu.shown)} />
            <motion.div
                className="absolute top-[88%] right-1 rounded-3xl bg-slate-50 border border-slate-200 px-4 py-3 whitespace-nowrap overflow-hidden"
                initial={false}
                animate={{
                    height: menu.shown ? "auto" : 0,
                    opacity: menu.shown ? 1 : 0
                }}
                transition={{ duration: 0.1 }}
                onClick={(e) => e.stopPropagation()}
            >
                {menu.content}
            </motion.div>
        </div>
    );
}