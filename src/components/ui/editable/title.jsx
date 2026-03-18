import React from "react";

/* External Functions */
import { useState, useRef, useEffect } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Functions */
import { cn } from "../../../functions/utils";
import { useOnClickOutside, useOnKeyPressed } from "../../../functions/hooks";

/* Internal Components */
import { Icon as IconButton } from "../icon";

export function Title({ defaultTitle, className, ...props }) {
    const [title, setTitle] = useState(defaultTitle);
    const [editing, setEditing] = useState(false);

    // Blur element when click outside is detected
    let ref = useOnClickOutside(() => {
        if (editing) ref.current.blur();
    });

    // Blur element when enter key is pressed
    ref = useOnKeyPressed(() => {
        if (editing) ref.current.blur();
    }, ["Enter", "NumpadEnter"], editing, ref);

    // Focus element when edit button is pressed
    useEffect(() => {
        if (editing) ref.current.focus();
    }, [editing]);

    if (editing) {
        const onBlur = (e) => {
            setEditing(false);
            setTitle(e.target.value);
        }

        return (
            <input
                ref={ref}
                type="text"
                defaultValue={title}
                onBlur={(e) => onBlur(e)}
                className={cn(className, "rounded-4xl px-4 py-2 border border-slate-300 focus:border-violet-400 outline-none")}
            />
        );
    } else {
        return (
            <div ref={ref} className="flex flex-row items-center border border-slate-200 px-4 py-2 gap-3">
                <h1 className={className}>
                    {title}
                </h1>
                <IconButton Source={SquarePen} onClick={() => setEditing(true)} size={20} />
            </div>
        );
    }
}