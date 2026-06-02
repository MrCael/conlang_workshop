import React from "react";

/* External Functions */
import { useState, useEffect, useRef } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Functions */
import { cn } from "../../../functions/utils";
import { useOnClickOutside, useOnKeyPressed } from "../../../functions/hooks";

/* Internal Components */
import { EditButtonSaveIndicator } from "../editButtonSaveIndicator";

export function Title({ title, setTitle, deleted = false, className = "" }) {
    const [editing, setEditing] = useState(false);

    const ref = useRef();
    const indicatorRef = useRef();

    /* This function handles saving and aborting edits to the text area as well as blurring the field and changing the editing status */
    const handleTitleBlur = (saving) => {
        if (editing) {
            ref.current.value = ref.current.value.trim();
            
            if (saving && ref.current.value !== title) {
                setTitle(ref.current.value);
                indicatorRef.current.handleSavedIndicator();
            }
            else ref.current.value = title

            ref.current.blur();
            setEditing(false);
        }
    };

    /* Blur element and abort edit when click outside is detected */
    useOnClickOutside((e) => {
        handleTitleBlur(false);
    }, [ref]);

    /*
        If the escape key is pressed, blur the text area and abort the edit
        If either enter key is pressed, blur the text area and save the edit 
    */
    useOnKeyPressed((e) => {
        handleTitleBlur(e.key !== "Escape");
    }, ["Enter", "NumpadEnter", "Escape"], ref);

    /* Focus element when edit button is pressed */
    useEffect(() => {
        if (editing) ref.current.focus();
    }, [editing]);

    let displayElement;

    if (editing) {
        displayElement = <input
            ref={ref}
            type="text"
            defaultValue={title}
            className={cn("self-start field-sizing-content font-bold bg-slate-50 outline-none", className)}
        />;
    } else {
        displayElement = <h1 ref={ref} className={cn("font-bold", className)}>
            {title}
        </h1>;
    }

    return (
        <div className="flex flex-row items-center">
            {displayElement}
            {deleted && (
                <span className="border border-violet-400 rounded-full px-2 py-0.5 text-violet-400">
                    deleted
                </span>
            )}
            {!deleted && <EditButtonSaveIndicator ref={indicatorRef} variant="default" editing={editing} onEdit={() => setEditing(true)} size={20} title="Title" />}
        </div>
    );
}