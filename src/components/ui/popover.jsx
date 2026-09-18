import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { cva } from "class-variance-authority";
import { createPortal } from "react-dom";
import { useRef, forwardRef, useState } from "react";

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

const PopoverBody = forwardRef(({ anchorRef, contentRenderer, closePopover, useParentAnchor = false, position, borderColor }, ref) => {
    const anchor = useParentAnchor ? anchorRef.current.parentElement : anchorRef.current;
    const rect = anchor.getBoundingClientRect();
    const style = getPopoverPositionOffsets(position, rect, useParentAnchor ? 3 : 8);

    return createPortal(
        <motion.div
            ref={ref}
            style={style}
            className={cn(popoverVariants({ borderColor }))}
            animate={{ height: "auto", opacity: 1, transition: { duration: 0.1 } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
        >
            {contentRenderer(closePopover)}
        </motion.div>,
        document.body
    );
});

export function Popover({ position, borderColor, variant, Source, size, contentRenderer, isNotifications = false, useParentAnchor = false, className = "", ...props }) {
    const [popoverShown, setPopoverShown] = useState(false);

    const triggerRef = useRef();
    const anchorRef = useRef();
    const popoverRef = useRef();

    const closePopover = () => {
        setPopoverShown(false);
    };

    useOnClickOutside(closePopover, [triggerRef, popoverRef]);

    return (
        <div ref={anchorRef} className={cn("relative", className)} {...props}>
            <IconButton ref={triggerRef} variant={variant} Source={Source} onClick={() => setPopoverShown(!popoverShown)} notifications={isNotifications} size={size} strokeWidth={1.75} />
            <AnimatePresence>
                {popoverShown && (
                    <PopoverBody
                        ref={popoverRef}
                        anchorRef={anchorRef}
                        contentRenderer={contentRenderer}
                        closePopover={closePopover}
                        useParentAnchor={useParentAnchor}
                        position={position}
                        borderColor={borderColor}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}