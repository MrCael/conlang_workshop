import React from "react"

import { useState } from "react";

export function TextDisplay() {
    const [textState ,setTextState] = useState("Phonemes:\n\nClasses:\n\nSyllables:\n\nWords:\n\nRules:\n")

    return (
        <div className="flex-1 relative rounded-4xl bg-slate-50">
            <div className="absolute inset-0 overflow-y-scroll rounded-4xl pr-3 pl-2 pt-3 pb-2 overflow-anchor-none">
                <div className="flex flex-col gap-4 w-full h-full">
                    <textarea className="w-full h-full resize-none outline-none">
                        {textState}
                    </textarea>
                </div>
            </div>
        </div>
    );
}