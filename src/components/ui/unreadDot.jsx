import React from "react";

/* External Functions */
import { useState } from "react";

/* Internal Functions */
import { cn } from "../../functions/utils";

export function UnreadDot({ isRead }) {
    const [dotColor, setDorColor] = useState(isRead ? "bg-slate-50 group-hover:bg-slate-200" : "bg-violet-400");
    return (
        <div className={cn(dotColor, "rounded-full w-2 h-2")}></div>
    );
}