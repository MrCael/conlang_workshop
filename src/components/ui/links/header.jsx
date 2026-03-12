import React from "react";

/* External Functions */
import { cva } from "class-variance-authority";

/* External Components */
import { Link as ReactLink } from "react-router-dom";

/* Internal Functions */
import { cn } from "../../../functions/utils";

const linkVariants = cva(
    "h-fit w-fit font-bold outline-none",
    {
        variants: {
            color: {
                black: "hover:text-violet-dull focus:text-violet-dull",
                violet: "hover:text-slate-800 focus:text-slate-800",
                onSlate: "hover:text-violet-400 focus:text-violet-400"
            },
            size: {
                lg: "text-2xl",
                sm: ""
            }
        }
    }
);

export function Link({ size, color, className, children, ...props }) {
    return (
        <ReactLink className={cn(linkVariants({ size, color, className }))} {...props}>
            {children}
        </ReactLink>
    );
}