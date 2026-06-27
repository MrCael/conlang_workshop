import React from "react";

/* External Functions */
import { useState, forwardRef, useCallback } from "react";

/* External Components */
import { Eye, EyeOff } from "lucide-react";

/* Internal Components */
import { Error } from "../error";
import { Icon as IconButton } from "../icon";
import { InputBox } from "./inputBox";

export const Input = forwardRef(({ type = "text", title, placeholder, defaultValue = "", onChange, error, children = null, autoFocus = false }, ref) => {
    const [functionalType, setFunctionalType] = useState(type);

    /*   
        This component displays the correct show/hide icon if the input type is password,
        and defines the onClick event to handle the toggle.
        
        Otherwise it displays nothing.
     */
    const ShowHideIcon = useCallback(() => {
        if (type !== "password") return null;

        return (
            <IconButton
                Source={functionalType === "text" ? EyeOff : Eye}
                onClick={() => setFunctionalType((prev) => prev === "text" ? "password" : "text")}
                onMouseDown={(e) => e.preventDefault()}
            />
        );
    }, [type, functionalType]);

    return (
        <div className="flex flex-col gap-2">
            <p>
                {title}
            </p>
            <InputBox ref={ref} type={functionalType} placeholder={placeholder} defaultValue={defaultValue} width={100} onChange={onChange} CondIcon={ShowHideIcon} className="peer" autoFocus={autoFocus} />
            <Error message={error} />
            {children}
        </div>
    );
});