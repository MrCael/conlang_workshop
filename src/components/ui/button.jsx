import React from "react";

/* External Functions */
import { forwardRef } from "react";
import { cva } from "class-variance-authority";

/* External Components */
import { Slot } from "@radix-ui/react-slot";

/* Internal Functions */
import { cn } from "../../functions/utils";

const buttonVariants = cva(
    "rounded-full text-center outline-none whitespace-nowrap min-w-max",
    {
        variants: {
            variant: {
                solid: "bg-violet-400 text-slate-50 hover:bg-violet-500 focus:bg-violet-500",
                outline: "border border-violet-400 text-violet-400 hover:border-transparent hover:bg-violet-400 hover:text-slate-50 focus:border-transparent focus:bg-violet-400 focus:text-slate-50",
                hover: "border border-transparent text-violet-dull hover:bg-violet-100 hover:border-violet-200 hover:text-slate-800 focus:bg-violet-100 focus:border-violet-200 focus:text-slate-800",
                white: "bg-white text-violet-400 hover:bg-violet-50 focus:bg-violet-50"
            },
            size: {
                lg: "text-2xl px-8 pb-5 pt-4.5",
                md: "py-4 px-6 text-lg",
                sm: "px-4 py-2"
            }
        },
        defaultVariants: {
            variant: "solid",
            size: "sm"
        }
    }
);

export const Button = forwardRef(function Button({ className, variant, size, asChild = false, ...props }, ref) {
    const Comp = asChild ? Slot : "button";

    return (
        <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
    );
});