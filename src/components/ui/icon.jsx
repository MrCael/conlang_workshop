import React from "react";

/* Internal Functions */
import { cn } from "../utils";

export function Icon({ Source, className = "", sourceClass = "", size, strokeWidth, ...props }) {
    return (
        <button className={cn("m-2 outline-none focus:text-violet-400", className)} {...props}>
            <Source className={cn("cursor-pointer w-fit h-fit hover:text-violet-400", sourceClass)} size={size} strokeWidth={strokeWidth} />
        </button>
    );
}