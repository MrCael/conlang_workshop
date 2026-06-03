import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { cva } from "class-variance-authority";
import { createPortal } from "react-dom";
import { useRef, forwardRef } from "react";

/* External Components */
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { cn, getPopoverPositionOffsets } from "../../functions/utils";
import { useOnClickOutside } from "../../functions/hooks";

/* Internal Components */
import { Icon as IconButton } from "./icon";

const popoverVariants = cva(
    "fixed h-0 opacity-0 rounded-3xl bg-slate-50 border border-slate-200 px-4 py-3 whitespace-nowrap overflow-hidden",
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

const PopoverBody = forwardRef(({ anchorRef, data, position, borderColor }, ref) => {
    const rect = anchorRef.current.getBoundingClientRect();
    const style = getPopoverPositionOffsets(position, rect);

    return createPortal(
        <motion.div
            ref={ref}
            style={style}
            className={cn(popoverVariants({ borderColor }))}
            animate={{ height: "auto", opacity: 1, transition: { duration: 0.1 } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
        >
            {data.content}
        </motion.div>,
        document.body
    );
});

export function Popover({ data, position, borderColor, className = "", ...props }) {
    const triggerRef = useRef();
    const popoverRef = useRef();

    useOnClickOutside(() => {
        data.setPopoverShown(false);
    }, [triggerRef, popoverRef]);

    return (
        <div {...props} className={cn("relative", className)}>
            <IconButton ref={triggerRef} variant={data.variant} Source={data.Source} onClick={() => data.setPopoverShown(!data.popoverShown)} notifications={data.notifications} size={data.size} strokeWidth={1.75} />
            <AnimatePresence>
                {data.popoverShown && <PopoverBody ref={popoverRef} anchorRef={triggerRef} data={data} position={position} borderColor={borderColor} />}
            </AnimatePresence>
        </div>
    );
}