import React from "react";

import { cn } from "../utils";

export function Link({href, className, children}) {
    return (
        <a href={href} className={cn("h-fit hover:underline", className)}>
            {children}
        </a>
    );
}