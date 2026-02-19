import React from "react";

/* External Functions */
import { forwardRef } from "react";

/* Internal Functions */
import { cn } from "../../functions/utils";

export const Icon = forwardRef(function Icon({ Source, className = "", sourceClass = "", size, strokeWidth, ...props }, ref) {
    return (
        <button  ref={ref} className={cn("m-2 outline-none focus:text-violet-400", className)} {...props}>
            <Source className={cn("cursor-pointer w-fit h-fit hover:text-violet-400", sourceClass)} size={size} strokeWidth={strokeWidth} />
        </button>
    );
});