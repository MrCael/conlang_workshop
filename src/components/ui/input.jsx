import React from "react";

/* External Functions */
import { useState, forwardRef } from "react";
import { cva } from "class-variance-authority";

/* External Components */
import { Eye, EyeOff } from "lucide-react";

/* Internal Functions */
import { cn } from "../../functions/utils";

/* Internal Components */
import { Error } from "./error";
import { Icon as IconButton } from "./icon";

const inputBoxVariants = cva(
    "inline-flex items-center border border-slate-300 rounded-lg focus-within:border-violet-400",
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

export const InputBox = forwardRef(function InputBox({ type, placeholder, className, width, onChange = () => {}, CondIcon }, ref) {
    return (
        <label className={className}>
            <div className={cn(inputBoxVariants({ width }))}>
                <input ref={ref} type={type} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn("rounded-md p-2 outline-none", `w-${width}`)} />
                <CondIcon />
            </div>
        </label>
    );
});

export const Input = forwardRef(function Input({ type = "text", title, placeholder, onChange, error, children = null }, ref) {
    const [functionalType, setFunctionalType] = useState(type);

    /*   
        This component displays the correct show/hide icon if the input type is password,
        and defines the onClick event to handle the toggle.
        
        Otherwise it displays nothing.
     */
    function ShowHideIcon() {
        if (type !== "password") return null;

        return (
            <IconButton
                Source={functionalType === "text" ? EyeOff : Eye}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setFunctionalType((prev) => prev === "text" ? "password" : "text")}
            />
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <p>
                {title}
            </p>
            <InputBox ref={ref} type={functionalType} placeholder={placeholder} width="100" onChange={onChange} CondIcon={ShowHideIcon} className="peer" />
            <Error message={error} />
            {children}
        </div>
    );
});