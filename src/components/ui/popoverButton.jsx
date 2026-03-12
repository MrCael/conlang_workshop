import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* Internal Components */
import { Icon as IconButton } from "./icon";

/* Internal Functions */
import { useOnClickOutside } from "../../functions/hooks";

export function PopoverButton({ data, ...props }) {
    const ref = useOnClickOutside(() => {
        data.menu.setShown(false);
    });

    return (
        <div className="relative" {...props}>
            <IconButton ref={ref} Source={data.Icon} sourceClass={data.sourceClass} size={30} strokeWidth={1.75} onClick={() => data.menu.setShown(!data.menu.shown)} />
            <motion.div
                className="absolute top-[88%] right-1 rounded-3xl bg-slate-50 border border-slate-200 px-4 py-3 whitespace-nowrap overflow-hidden"
                initial={false}
                animate={{
                    height: data.menu.shown ? "auto" : 0,
                    opacity: data.menu.shown ? 1 : 0
                }}
                transition={{ duration: 0.1 }}
                onClick={(e) => e.stopPropagation()}
            >
                {data.menu.content}
            </motion.div>
        </div>
    );
}