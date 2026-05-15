import React from "react";

/* External Functions */
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

/* External Components */
import { SquarePen } from "lucide-react";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { cn, shortenText, extendTextBox } from "../../../functions/utils";
import { useOnClickOutside, useOnKeyPressed } from "../../../functions/hooks";

/* Internal Components */
import { Icon as IconButton } from "../icon";
import { SavedIndicator } from "../savedIndicator";

export function Field({ title, text, setText, parentRef, className = "" }) {
    const [editing, setEditing] = useState(false);
    const [shownText, setShownText] = useState(text);
    const [fullShown, setFullShown] = useState(false);
    const [savedVisible, setSavedVisible] = useState(false);

    const ref = useRef();

    /* This function handles saving and aborting edits to the text area as well as blurring the field and changing the editing status */
    const handleTextBlur = (saving) => {
        if (editing) {
            if (saving && ref.current.value !== text) {
                setText(ref.current.value);
                ref.current.value = fullShown ? ref.current.value : shortenText(ref.current.value, 128);
                setSavedVisible(true);
            } else ref.current.value = fullShown ? text : shortenText(text, 128);

            ref.current.blur();
            setEditing(false);
        }
    };

    /* This function dynamically sets the height of the text box to fit the content */
    const setHeightToFit = () => {
        ref.current.style.height = "auto";
        ref.current.style.height = `${ref.current.scrollHeight}px`;
    };

    /* Always set the text to the full text when text area is being edited */
    const editText = () => {
        setEditing(true);
        ref.current.value = text;
    };

    /* Blur element when click outside is detected */
    useOnClickOutside((e) => {
        handleTextBlur(false);
    }, [ref]);
    
    /*
        If the escape key is pressed, blur the text area and abort the edit
        If either enter key is pressed, blur the text area and save the edit
    */
    useOnKeyPressed((e) => {
        if (e.key === "Escape") handleTextBlur(false);
        else handleTextBlur(true);
    }, ["Enter", "NumpadEnter", "Escape"], ref);

    /* Focus element when edit button is pressed, set cursor to the end of the text, and set height to fit content */
    useEffect(() => {
        if (editing) {
            ref.current.focus();
            ref.current.selectionStart = ref.current.value.length;
        }

        setHeightToFit();
    }, [editing]);

    /* Toggle between full and shortened text when toggle button is clicked */
    useEffect(() => {
        ref.current.value = fullShown ? text : shortenText(text, 128);
        setHeightToFit();
    }, [fullShown]);

    return (
        <div className={cn("flex flex-col gap-2", className)}>
            <div className="flex flex-row items-center gap-2">
                <h2 className="font-semibold text-2xl ml-6">
                    <a className="cursor-pointer">{title}</a>
                </h2>
                {!editing && <>
                    <IconButton Source={SquarePen} onClick={editText} size={20} className="hover:text-violet-500 group-focus:text-violet-500" />
                    <SavedIndicator title="Description" visible={savedVisible} setVisible={setSavedVisible} className="border-violet-500 text-violet-500" />
                </>}
            </div>
            <div className={cn("flex flex-col self-start rounded-4xl px-6 py-4 w-full gap-2", editing ? "bg-slate-50" : "bg-slate-200")}>
                <textarea
                    ref={ref}
                    spellCheck="false"
                    onInput={extendTextBox}
                    defaultValue={shortenText(text, 128)}
                    className="w-full outline-none resize-none"
                    rows="1"
                    disabled={!editing}
                />
                {text.length > 128 && !editing && <button onClick={() => setFullShown(!fullShown)} className="text-violet-400 hover:underline hover:decoration-violet-400 w-fit cursor-pointer outline-none transition-colors duration-200">
                    read {fullShown ? "less" : "more"}
                </button>}
            </div>
        </div>
    );
}