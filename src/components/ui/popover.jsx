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
    "absolute rounded-3xl bg-slate-50 border border-slate-200 px-4 py-3 whitespace-nowrap overflow-hidden",
    {
        variants: {
            borderColor: {
                slate: "border-slate-200",
                violet: "border-violet-200"
            },
            position: {
                top_right_bottom_right: "top-[110%] -right-0.5",
                top_right_bottom_left: "top-[80%] right-[80%]",
                top_right_top_left: "right-[110%] top-0",
            }
        },
        defaultVariants: {
            borderColor: "slate",
            position: "top_right_bottom_right"
        }
    }
);

export function Popover({ data, position, borderColor, propagate = false, ...props }) {
    const ref = useOnClickOutside(() => {
        data.setPopoverShown(false);
    });

    const stopPropagation = propagate ? () => {} : (e) => e.stopPropagation();

    return (
        <div className="relative" {...props}>
            <IconButton ref={ref} variant={data.variant} Source={data.Source} onClick={() => data.setPopoverShown(!data.popoverShown)} notifications={data.notifications} size={data.size} strokeWidth={1.75} />
            <motion.div
                className={cn(popoverVariants({ position, borderColor }))}
                initial={false}
                animate={{
                    height: data.popoverShown ? "auto" : 0,
                    opacity: data.popoverShown ? 1 : 0
                }}
                transition={{ duration: 0.1 }}
                onClick={(e) => stopPropagation(e)}
            >
                {data.content}
            </motion.div>
        </div>
    );
}