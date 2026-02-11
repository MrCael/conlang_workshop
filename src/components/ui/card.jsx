import React from "react";

import { cva } from "class-variance-authority";
import { cn } from "./utils";

const cardVariants = cva(
    "rounded-3xl bg-white/70 backdrop-blur shadow-md",
    {
        variants: {
            variant: {
                default: "",
                subtle: "bg-white/50 shadow-sm",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

const Card = React.forwardRef(function Card({ className, variant, ...props }, ref) {
  return (
    <div ref={ref} className={cn(cardVariants({ variant }), className)} {...props} />
  );
});

const CardContent = React.forwardRef(function CardContent({ className, ...props }, ref) {
  return <div ref={ref} className={cn("p-6", className)} {...props} />;
});

export { Card, CardContent };