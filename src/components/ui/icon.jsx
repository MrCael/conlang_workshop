import React from "react";

/* Internal Functions */
import { cn } from "../utils";

export function Icon({ Source, className, sourceClass = "", ...props }) {
    return (
        <button className={cn("m-2 outline-none focus:text-violet-400", className)} {...props}>
            <Source className={cn("hover:text-violet-400 cursor-pointer", sourceClass)} />
        </button>
    );
}