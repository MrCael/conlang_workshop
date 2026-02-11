import React from "react";

import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "./utils";

const buttonVariants = cva(
    "rounded-full",
    {
        variants: {
            variant: {
                solid: "bg-violet-400 text-white hover:bg-violet-500",
                outline: "border border-violet-400 text-violet-400 hover:border-transparent hover:bg-violet-400 hover:text-white",
                transparent: "border border-transparent text-[#6f5c8a] hover:bg-violet-100 hover:border-violet-200 hover:text-slate-800"
            },
            size: {
                sm: "px-4 py-2",
                lg: "text-2xl px-8 pb-5 pt-4.5"
            }
        },
        defaultVariants: {
            variant: "solid",
            size: "sm"
        }
    }
);

const Button = React.forwardRef(function Button({ className, variant, size, asChild = false, ...props }, ref) {
    const Comp = asChild ? Slot : "button";

    return (
        <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
    );
});

export { Button, buttonVariants };