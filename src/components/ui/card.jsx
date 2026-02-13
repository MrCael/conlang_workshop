import React from "react";

import { cva } from "class-variance-authority";
import { cn } from "../utils";

const cardVariants = cva(
    "flex flex-col gap-3 rounded-lg",
    {
        variants: {
            variant: {
                feature: "border border-violet-200 bg-violet-100 transition-all duration-400 ease-in-out hover:shadow-lg hover:scale-105",
                section: "bg-slate-50 shadow-md items-center w-fit mx-auto"
            },
            size: {
                lg: "p-10",
                sm: "p-6 h-50",
            },
        }
    }
);

export function Card({ variant, size, className, children, ...props }) {
    return (
        <div className={cn(cardVariants({ variant, size, className }))} {...props}>
            {children}
        </div>
    )
}