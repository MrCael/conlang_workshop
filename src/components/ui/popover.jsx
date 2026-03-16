import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* Internal Components */
import { Icon as IconButton } from "./icon";

/* Internal Functions */
import { useOnClickOutside } from "../../functions/hooks";

export function Popover({ data, ...props }) {

    const ref = useOnClickOutside(() => {
        data.setPopoverShown(false);
    });

    return (
        <div className="relative" {...props}>
            <IconButton ref={ref} variant={data.variant} Source={data.Source} onClick={() => data.setPopoverShown(!data.popoverShown)} notifications={data.notifications} size={data.size} strokeWidth={1.75} />
            <motion.div
                className="absolute top-[88%] right-1 rounded-3xl bg-slate-50 border border-slate-200 px-4 py-3 whitespace-nowrap overflow-hidden"
                initial={false}
                animate={{
                    height: data.popoverShown ? "auto" : 0,
                    opacity: data.popoverShown ? 1 : 0
                }}
                transition={{ duration: 0.1 }}
                onClick={(e) => e.stopPropagation()}
            >
                {data.content}
            </motion.div>
        </div>
    );
}