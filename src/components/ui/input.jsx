import React from "react";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { Error } from "./error";

export function Input({ type = "text", title, placeholder, onChange, error, children = null }) {
    const [functionalType, setFunctionalType] = useState(type);

    /*   
        This component displays the correct show/hide icon if the input type is password,
        and defines the onClick event to handle the toggle.
        
        Otherwise it displays nothing.
     */
    function ShowHideIcon() {
        if (type !== "password") return null;

        const Icon = functionalType === "text" ? EyeOff : Eye;

        return <Icon className="m-2" onClick={() => setFunctionalType(functionalType === "text" ? "password" : "text")} />
    }

    return (
        <div className="flex flex-col gap-2">
            <p>
                {title}
            </p>
            <label className="peer">
                <div className="inline-flex items-center border border-slate-300 rounded-lg w-100 focus-within:border-violet-400">
                    <input type={functionalType} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="rounded-md p-2 w-100 outline-none" />
                    <ShowHideIcon />
                </div>
            </label>
            <Error messages={error} />
            {children}
        </div>
    );
}