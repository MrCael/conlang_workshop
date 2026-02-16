import React from "react";

/* External Functions */
import { useState, forwardRef } from "react";

/* External Components */
import { Eye, EyeOff } from "lucide-react";

/* Internal Components */
import { Error } from "./error";

export const Input = forwardRef(function Input({ type = "text", title, placeholder, onChange, error, children = null }, ref) {
    const [functionalType, setFunctionalType] = useState(type);

    /*   
        This component displays the correct show/hide icon if the input type is password,
        and defines the onClick event to handle the toggle.
        
        Otherwise it displays nothing.
     */
    function ShowHideIcon() {
        if (type !== "password") return null;

        const Icon = functionalType === "text" ? EyeOff : Eye;

        return (
            <button
                className="m-2 outline-none focus:text-violet-400"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setFunctionalType((prev) => prev === "text" ? "password" : "text")}
            >
                <Icon />
            </button>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <p>
                {title}
            </p>
            <label className="peer">
                <div className="inline-flex items-center border border-slate-300 rounded-lg w-100 focus-within:border-violet-400">
                    <input ref={ref} type={functionalType} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="rounded-md p-2 w-100 outline-none" />
                    <ShowHideIcon />
                </div>
            </label>
            <Error message={error} />
            {children}
        </div>
    );
});