import React from "react";

/* External Functions */
import { useState, useRef, useEffect } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Functions */
import { cn, shortenText, setPositionToParentTop, stopPropagationOnCurrent, extendTextBox } from "../../../functions/utils";

/* Internal Components */
import { Icon as IconButton } from "../icon";
import { useOnClickOutside, useOnKeyPressed } from "../../../functions/hooks";

export function Field({ title, text, setText, parentRef, className = "" }) {
    const [editing, setEditing] = useState(false);
    const [shortText, setShortText] = useState(shortenText(text, 128));
    const [fullShown, setFullShown] = useState(false);

    const ref = useRef();

    let component;
    let textRef;

    /* Blur element when click outside is detected */
    textRef = useOnClickOutside(() => {
        if (editing) textRef.current.blur();
    }, textRef);

    /* Blur element when enter key is pressed */
    textRef = useOnKeyPressed(() => {
        if (editing) textRef.current.blur();
    }, ["Enter", "NumpadEnter"], editing, textRef);

    /* Focus element when edit button is pressed and set cursor to the end of the text */
    useEffect(() => {
        if (editing) {
            textRef.current.focus();
            textRef.current.selectionStart = textRef.current.value.length;
        }
    }, [editing]);

    /* Updates the shown text state variable when the text is edited */
    useEffect(() => {
        if (text !== null) setShortText(shortenText(text, 128));
    }, [text]);

    if (editing) {
        const onBlur = (e) => {
            setEditing(false);
            setText(e.target.value);
        };

        component = (
            <textarea
                ref={textRef}
                spellCheck="false"
                onInput={extendTextBox}
                onBlur={onBlur}
                defaultValue={text}
                className="self-start w-full rounded-4xl bg-slate-50 px-6 py-4 outline-none resize-none"
                rows="1"
            />
        );
    } else {
        component = (
            <div ref={textRef} onClick={stopPropagationOnCurrent} className="flex flex-col self-start rounded-4xl bg-slate-200 px-6 py-4 w-full gap-2">
                {fullShown ? text : shortText}
                {text.length > 128 && <button onClick={() => setFullShown(!fullShown)} className="text-violet-400 hover:underline hover:decoration-violet-400 w-fit cursor-pointer outline-none">
                    read {fullShown ? "less" : "more"}
                </button>}
            </div>
        );
    }

    return (
        <div ref={ref} onClick={() => setPositionToParentTop(parentRef, ref)} className={cn("flex flex-col gap-2", className)}>
            <div className="flex flex-row items-center gap-2" onClick={stopPropagationOnCurrent}>
                <h2 className="font-semibold text-2xl ml-6">
                    <a className="cursor-pointer">{title}</a>
                </h2>
                {!editing && <IconButton Source={SquarePen} onClick={() => setEditing(true)} size={20} className="hover:text-violet-500 group-focus:text-violet-500" />}
            </div>
            {component}
        </div>
    );
}