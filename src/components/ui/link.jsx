import React from "react";

import { cva } from "class-variance-authority";
import { Link as ReactLink } from "react-router-dom";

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

export function Link({ to, variant, className, children, ...props }) {
    return (
        <ReactLink to={to} className={cn(linkVariants({ variant, className }))} {...props}>
            {children}
        </ReactLink>
    );
}