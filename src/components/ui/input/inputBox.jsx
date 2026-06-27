import React from "react";

/* External Functions */
import { forwardRef } from "react";
import { cva } from "class-variance-authority";

/* Internal Functions */
import { cn } from "../../../functions/utils";

const inputBoxVariants = cva(
    "inline-flex items-center border border-slate-300 rounded-2xl focus-within:border-violet-400 pr-2",
    {
        variants: {
            width: {
                full: "w-full",
                225: "w-225",
                100: "w-100"
            }
        },
        defaultVariants: {
            width: 100
        }
    }
);

export const InputBox = forwardRef(({ type, placeholder, defaultValue = "", className, width, onChange = () => {}, CondIcon, autoFocus = false }, ref) => {
    return (
        <label className={className}>
            <div className={cn(inputBoxVariants({ width }))}>
                <input ref={ref} type={type} placeholder={placeholder} value={defaultValue} onChange={(e) => onChange(e.target.value)} className={cn("rounded-md p-2 outline-none", `w-${width}`)} autoFocus={autoFocus} />
                <CondIcon />
            </div>
        </label>
    );
});