import React from "react";

/* External Functions */
import { useState, useEffect, useRef } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Functions */
import { cn } from "../../../functions/utils";
import { useOnClickOutside, useOnKeyPressed } from "../../../functions/hooks";

/* Internal Components */
import { Icon as IconButton } from "../icon";
import { SavedIndicator } from "../savedIndicator";

export function Title({ title, setTitle, className }) {
    const [editing, setEditing] = useState(false);
    const [savedVisible, setSavedVisible] = useState(false);

    const ref = useRef();

    /* This function handles saving and aborting edits to the text area as well as blurring the field and changing the editing status */
    const handleTitleBlur = (saving) => {
        if (editing) {
            if (saving && ref.current.value !== title) {
                setTitle(ref.current.value);
                setSavedVisible(true);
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
        if (e.key === "Escape") handleTitleBlur(false);
        else handleTitleBlur(true);
    }, ["Enter", "NumpadEnter", "Escape"], ref);

    /* Focus element when edit button is pressed */
    useEffect(() => {
        if (editing) ref.current.focus();
    }, [editing]);

    if (editing) {
        return (
            <input
                ref={ref}
                type="text"
                defaultValue={title}
                className={cn("self-start field-sizing-content font-bold bg-slate-50 outline-none", className)}
            />
        );
    } else {
        return (
            <div ref={ref} className="flex flex-row items-center">
                <h1 className={cn("font-bold", className)}>
                    {title}
                </h1>
                {!editing && <>
                    <IconButton Source={SquarePen} onClick={() => setEditing(true)} size={20} />
                    <SavedIndicator title="Title" visible={savedVisible} setVisible={setSavedVisible} />
                </>}
            </div>
        );
    }
}