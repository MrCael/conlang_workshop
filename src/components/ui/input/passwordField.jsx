import React from "react";

/* External Functions */
import { useState, forwardRef } from "react";

/* External Components */
import { Eye, EyeOff } from "lucide-react";

/* Internal Components */
import { Icon as IconButton } from "../icon";
import { InputField } from "./inputField";

export const PasswordField = forwardRef((props, ref) => {
    const [visible, setVisible] = useState(false);

    return (
        <InputField
            ref={ref}
            {...props}
            type={visible ? "text" : "password"}
            endAdornment={
                <IconButton
                    Source={visible ? Eye : EyeOff}
                    onClick={() => setVisible(!visible)}
                    onMouseDown={(e) => e.preventDefault()}
                />
            }
        />
    );
});