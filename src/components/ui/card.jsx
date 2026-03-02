import React from "react";

/* External Functions */
import { cva } from "class-variance-authority";

/* Internal Functions */
import { cn } from "../../functions/utils";

const cardVariants = cva(
    "flex flex-col gap-3",
    {
        variants: {
            variant: {
                feature: "border border-violet-200 bg-violet-100 transition-all duration-400 ease-in-out hover:shadow-lg hover:scale-105 p-6 h-50 rounded-lg",
                form: "bg-slate-50 shadow-md items-center w-fit mx-auto p-10 rounded-[3rem]",
                language: "justify-center bg-slate-50 border border-slate-200 rounded-3xl p-4 gap-1 h-48",
                quickLink: "justify-center bg-slate-50 border border-slate-200 rounded-3xl p-4 gap-1 items-center group-hover:bg-violet-400 group-focus:bg-violet-400 cursor-pointer h-48"
            }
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