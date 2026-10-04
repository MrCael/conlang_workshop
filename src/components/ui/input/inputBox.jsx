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

export const InputBox = forwardRef(({ type = "text", placeholder, value, defaultValue, onChange, endAdornment, width, className = "", autoFocus = false }, ref) => {
    return (
        <label className={className}>
            <div className={cn(inputBoxVariants({ width }))}>
                <input
                    ref={ref}
                    type={type}
                    placeholder={placeholder}
                    value={value}
                    defaultValue={defaultValue}
                    onChange={(e) => onChange?.(e.target.value)}
                    className="min-w-0 flex-1 rounded-md p-2 outline-none"
                    autoFocus={autoFocus}
                />
                {endAdornment}
            </div>
        </label>
    );
});