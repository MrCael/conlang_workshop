import React from "react";

import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "../utils";

const headerVariants = cva(
    "font-bold",
    {
        variants: {
            size: {
                "2xl": "text-7xl",
                xl: "text-4xl",
                lg: "text-2xl",
                md: "text-lg",
                sm: ""
            }
        },
        defaultVariants: {
            size: "lg"
        }
    }
);

const tagMap = {
    "2xl": "h1",
    xl: "h2",
    lg: "h3",
    md: "h4",
    sm: "h5"
}

export function Header({ size, className, children, asChild = false }) {
    const Comp = asChild ? Slot : tagMap[size];

    return (
        <Comp className={cn(headerVariants({ size, className }))}>
            {children}
        </Comp>
    );
}