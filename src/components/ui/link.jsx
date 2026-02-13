import React from "react";

import { cva } from "class-variance-authority";
import { cn } from "../utils";

const linkVariants = cva(
    "h-fit",
    {
        variants: {
            variant: {
                default: "hover:underline",
                legal: "underline hover:text-violet-400 hover:decoration-violet-400"
            },
        },
        defaultVariants: {
            variant: "default",
        }
    }
);

export function Link({ href, variant, className, children, ...props }) {
    return (
        <a href={href} className={cn(linkVariants({ variant, className }))} {...props}>
            {children}
        </a>
    );
}