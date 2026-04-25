import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { cva } from "class-variance-authority";
import { createPortal } from "react-dom";
import { useRef } from "react";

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

function PopoverBody({ anchorRef, data, position, borderColor, stopPropagation }) {
    if (!data.popoverShown) return null;

    const rect = anchorRef.current.getBoundingClientRect();
    const style = getPopoverPositionOffsets(position, rect);

    return createPortal(
        <motion.div
            style={style}
            className={cn(popoverVariants({ borderColor }))}
            animate={{ height: "auto", opacity: 1 }}
            transition={{ duration: 0.1 }}
            onClick={stopPropagation}
        >
            {data.content}
        </motion.div>,
        document.body
    );
}

export function Popover({ data, position, borderColor, propagate = false, ...props }) {
    const ref = useOnClickOutside(() => {
        data.setPopoverShown(false);
    });

    const stopPropagation = propagate ? () => {} : (e) => e.stopPropagation();

    return (
        <div {...props}>
            <IconButton ref={ref} variant={data.variant} Source={data.Source} onClick={() => data.setPopoverShown(!data.popoverShown)} notifications={data.notifications} size={data.size} strokeWidth={1.75} />
            <PopoverBody anchorRef={ref} data={data} position={position} borderColor={borderColor} stopPropagation={stopPropagation} />
        </div>
    );
}