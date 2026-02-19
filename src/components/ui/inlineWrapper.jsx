import React from "react";

/* Internal Functions */
import { cn } from "../../functions/utils";

export function InlineWrapper({ className, children }) {
    return (
        <div className={cn("flex gap-3", className)}>
            {children}
        </div>
    );
}