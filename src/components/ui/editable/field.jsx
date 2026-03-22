import React, { useEffect } from "react";

/* External Functions */
import { useState, useRef } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Functions */
import { cn, shortenText, setPositionToParentTop, stopPropagationOnCurrent } from "../../../functions/utils";

/* Internal Components */
import { Icon as IconButton } from "../icon";
import { useOnClickOutside, useOnKeyPressed } from "../../../functions/hooks";

export function Field({ title, parentRef, className = "" }) {
    const [editing, setEditing] = useState(false);
    const [description, setDescription] = useState("Created on Mar. 21, 2026 by Cael Erickson");
    const [shownDesc, setShownDesc] = useState(shortenText(description, 128));
    const [fullShown, setFullShown] = useState(false);
    const ref = useRef();

    let component;
    let textRef;

    // Blur element when click outside is detected
    textRef = useOnClickOutside(() => {
        if (editing) textRef.current.blur();
    }, textRef);

    // Blur element when enter key is pressed
    textRef = useOnKeyPressed(() => {
        if (editing) textRef.current.blur();
    }, ["Enter", "NumpadEnter"], editing, textRef);

    // Focus element when edit button is pressed and set cursor to the end of the text
    useEffect(() => {
        if (editing) {
            textRef.current.focus();
            textRef.current.selectionStart = textRef.current.value.length;
        }
    }, [editing]);

    // Updates the shown description state variable when the description is edited
    useEffect(() => {
        setShownDesc(fullShown ? description : shortenText(description, 128));
    }, [description]);

    if (editing) {
        function onBlur(e) {
            setEditing(false);
            setDescription(e.target.value);
        };

        component = (
            <textarea
                ref={textRef}
                spellCheck="false"
                onBlur={onBlur}
                defaultValue={description}
                className="self-start field-sizing-content rounded-4xl bg-slate-50 px-6 py-4 outline-none resize-none"
            />
        );
    } else {
        function toggleDescriptionLength() {
            if (fullShown) {
                setShownDesc(shortenText(description, 128));
            } else {
                setShownDesc(description);
            }

            setFullShown(prev => !prev);
        }

        component = (
            <div ref={textRef} onClick={stopPropagationOnCurrent} className="flex flex-col self-start rounded-4xl bg-slate-200 px-6 py-4 min-w-full gap-2">
                {shownDesc}
                {description.length > 128 && <button onClick={toggleDescriptionLength} className="text-violet-400 hover:underline hover:decoration-violet-400 w-fit cursor-pointer">
                    read {fullShown ? "less" : "more"}
                </button>}
            </div>
        );
    }

    return (
        <div ref={ref} onClick={() => setPositionToParentTop(parentRef, ref)} className={cn("flex flex-col gap-2", className)}>
            <div className="flex flex-row items-center gap-2" onClick={stopPropagationOnCurrent}>
                <h2 className="font-semibold text-2xl ml-6 cursor-pointer">
                    <a className="cursor-pointer">{title}</a>
                </h2>
                {!editing && <IconButton Source={SquarePen} onClick={() => setEditing(true)} size={20} className="m-1" />}
            </div>
            {component}
        </div>
    );
}