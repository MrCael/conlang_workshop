import React from "react";

/* External Functions */
import { forwardRef } from "react";
import { cva } from "class-variance-authority";

/* Internal Functions */
import { cn } from "../../functions/utils";

const buttonVariants = cva(
    "group outline-none",
    {
        variants: {
            variant: {
                "default, defaultDark": "mx-2",
                options: "align-middle"
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
);

const sourceVariants = cva(
    "cursor-pointer w-fit h-fit transition-colors duration-200",
    {
        variants: {
            variant: {
                default: "hover:text-violet-400 group-focus:text-violet-400",
                defaultDark: "hover:text-violet-500 group-focus:text-violet-500",
                options: "p-1 text-slate-400 rounded-full group-hover:bg-violet-400 group-hover:text-slate-50 group-focus:bg-violet-400 group-focus:text-slate-50"
            }
        },
        compoundVariants: [
            {
                variant: "default",
                notifications: true,
                className: "notifications"
            }
        ],
        defaultVariants: {
            variant: "default"
        }
    }
);

export const Icon = forwardRef(({ variant, Source, onClick, className, notifications = false, size = 24, strokeWidth = 2, ...props }, ref) => {    
    return (
        <button ref={ref} className={cn(buttonVariants({ variant }))} onClick={onClick} {...props}>
            <Source className={cn(sourceVariants({ variant, notifications, className }))} size={size} strokeWidth={strokeWidth} />
        </button>
    );
});