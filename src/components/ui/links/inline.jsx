import React from "react";

/* External Functions */
import { cva } from "class-variance-authority";

/* External Components */
import { Link as ReactLink } from "react-router-dom";

/* Internal Functions */
import { cn } from "../../../functions/utils";

const linkVariants = cva(
    "h-fit w-fit outline-none",
    {
        variants: {
            variant: {
                default: "hover:underline focus:underline",
                legal: "underline hover:text-violet-400 hover:decoration-violet-400 focus:text-violet-400 focus:decoration-violet-400"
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