import React from "react";

/* Internal Functions */
import { cn } from "../../functions/utils";

export function Section({ className, children }) {
    return (
        <div className={cn("mx-auto px-20 py-30", className)}>
            {children}
        </div>
    );
}