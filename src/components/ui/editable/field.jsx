import React, { useEffect } from "react";

/* External Functions */
import { useState } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Functions */
import { oneParaFiller, cn, shortenText } from "../../../functions/utils";

/* Internal Components */
import { Icon as IconButton } from "../icon";
import { useOnClickOutside, useOnKeyPressed } from "../../../functions/hooks";

export function Field({ title, className = "" }) {
    const [editing, setEditing] = useState(false);
    const [description, setDescription] = useState(oneParaFiller);
    const [shownDesc, setShownDesc] = useState(shortenText(description, 128));
    const [fullShown, setFullShown] = useState(false);

    let component;

    // Blur element when click outside is detected
    let ref = useOnClickOutside(() => {
        if (editing) ref.current.blur();
    });

    // Blur element when enter key is pressed
    ref = useOnKeyPressed(() => {
        if (editing) ref.current.blur();
    }, ["Enter", "NumpadEnter"], editing, ref);

    // Focus element when edit button is pressed and set cursor to the end of the text
    useEffect(() => {
        if (editing) {
            ref.current.focus();
            ref.current.selectionStart = ref.current.value.length;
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
            <textarea ref={ref} spellCheck="false" onBlur={onBlur} defaultValue={description} className="self-start field-sizing-content rounded-4xl bg-slate-50 px-6 py-4 outline-none resize-none" />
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
            <div ref={ref} className="flex flex-col self-start rounded-4xl bg-slate-50 px-6 py-4 gap-2">
                {shownDesc}
                <p onClick={toggleDescriptionLength} className="text-violet-400 hover:underline hover:decoration-violet-400 w-fit">
                    read {fullShown ? "less" : "more"}
                </p>
            </div>
        );
    }

    return (
        <div className={cn("flex flex-col gap-2", className)}>
            <div className="flex flex-row items-center gap-2 mt-2">
                <h2 className="font-semibold text-2xl ml-6">
                    {title}
                </h2>
                {!editing && <IconButton Source={SquarePen} onClick={() => setEditing(true)} size={20} className="m-1" />}
            </div>
            {component}
        </div>
    );
}