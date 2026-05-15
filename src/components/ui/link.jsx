import React from "react";

/* External Functions */
import { cva } from "class-variance-authority";

/* External Components */
import { Link as ReactLink } from "react-router-dom";
import { Slot } from "@radix-ui/react-slot";

/* Internal Functions */
import { cn } from "../../functions/utils";

const linkVariants = cva(
    "h-fit w-fit outline-none cursor-pointer transition-colors duration-200",
    {
        variants: {
            variant: {
                header: "font-bold",
                inline: "hover:underline focus:underline",
                legal: "underline hover:text-violet-400 hover:decoration-violet-400 focus:text-violet-400 focus:decoration-violet-400"
            },
            size: {
                lg: "text-2xl"
            }
        },
        compoundVariants: [
            {
                variant: "header",
                color: "dull",
                className: "hover:text-violet-dull focus:text-violet-dull"
            },
            {
                variant: "header",
                color: "violet",
                className: "hover:text-slate-800 focus:text-slate-800"
            },
            {
                variant: "header",
                color: "slate",
                className: "hover:text-violet-400 focus:text-violet-400"
            }
        ],
        defaultVariants: {
            variant: "inline",
            color: "dull",
            size: null
        }
    }
);

export function Link({ variant, color, size, className, asChild = false, ...props }) {
    const Comp = asChild ? Slot : ReactLink;

    return <Comp className={cn(linkVariants({ variant, color, size, className }))} {...props} />;
}