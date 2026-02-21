import React from "react";

/* Internal Functions */
import { cn } from "../../functions/utils";

export function UnreadDot({ isActive }) {
    const colorClass = isActive ? "bg-violet-400" : "bg-slate-50 group-hover:bg-slate-200";

    return (
        <div className={cn(colorClass, "rounded-full w-2 h-2")}></div>
    );
}