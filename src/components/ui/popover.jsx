import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { cva } from "class-variance-authority";

/* Internal Functions */
import { cn } from "../../functions/utils";

/* Internal Components */
import { Icon as IconButton } from "./icon";

/* Internal Functions */
import { useOnClickOutside } from "../../functions/hooks";

const popoverVariants = cva(
    "absolute top-[88%] right-1 rounded-3xl bg-slate-50 border border-slate-200 px-4 py-3 whitespace-nowrap overflow-hidden",
    {
        variants: {
            borderColor: {
                slate: "border-slate-200",
                violet: "border-violet-200"
            }
        },
        defaultVariants: {
            borderColor: "slate"
        }
    }
);

export function Popover({ data, borderColor, ...props }) {

    const ref = useOnClickOutside(() => {
        data.setPopoverShown(false);
    });

    return (
        <div className="relative" {...props}>
            <IconButton ref={ref} variant={data.variant} Source={data.Source} onClick={() => data.setPopoverShown(!data.popoverShown)} notifications={data.notifications} size={data.size} strokeWidth={1.75} />
            <motion.div
                className={cn(popoverVariants({ borderColor }))}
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