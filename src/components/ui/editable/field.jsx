import React, { useEffect } from "react";

/* External Functions */
import { useRef, useState } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Functions */
import { oneParaFiller } from "../../../functions/utils";

/* Internal Components */
import { Icon as IconButton } from "../icon";
import { useOnClickOutside, useOnKeyPressed, useEditableText } from "../../../functions/hooks";

function FieldContent({ defaultText }) {
    const [description, setDescription] = useState(defaultText);
    const [shownDesc, setShownDesc] = useState(`${description.slice(0, 128)} ...`);
    const [fullShown, setFullShown] = useState(false);

    const { editing, setEditing } = useEditableText();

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

    if (editing) {
        function onBlur(e) {
            setEditing(false);
            setDescription(e.target.value);
        };

        return (
            <textarea ref={ref} spellcheck="false" onBlur={onBlur} className="self-start field-sizing-content rounded-4xl bg-slate-50 px-6 py-4 outline-none resize-none">
                {description}
            </textarea>
        );
    } else {
        function toggleDescriptionLength() {
            if (fullShown) {
                setShownDesc(`${description.slice(0, 128)} ...`);
            } else {
                setShownDesc(description);
            }

            setFullShown(prev => !prev);
        }

        return (
            <div ref={ref} className="flex flex-col self-start rounded-4xl bg-slate-50 px-6 py-4 gap-2">
                {shownDesc}
                <p onClick={toggleDescriptionLength} className="text-violet-400 hover:underline hover:decoration-violet-400 w-fit">
                    read {fullShown ? "less" : "more"}
                </p>
            </div>
        );
    }
}

export function Field({ title }) {
    const { editing, setEditing } = useEditableText();

    return (
        <div className="flex-1 flex flex-col gap-2">
            <div className="flex flex-row items-center gap-2">
                <h2 className="font-semibold text-2xl ml-6">
                    {title}
                </h2>
                {!editing && <IconButton Source={SquarePen} onClick={() => setEditing(true)} size={20} className="m-1" />}
            </div>
            <FieldContent defaultText={oneParaFiller} />
        </div>
    );
}