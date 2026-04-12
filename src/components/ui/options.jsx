import React from "react";

/* External Functions */
import { useState } from "react";

/* External Components */
import { EllipsisVertical } from "lucide-react";

/* Internal Constants */
import { options } from "../../functions/utils";

/* Internal Components */
import { Popover } from "../ui/popover";

function Options() {
    return (
        <div className="flex flex-col gap-1">
            {options.map((option, index) => (
                <button key={index} className="w-fit h-fit hover:text-violet-400 focus:text-violet-400 cursor-pointer outline-none">{option}</button>
            ))}
        </div>
    );
}

export function OptionsPopover({ iconSize, position, borderColor }) {
    const [optionsShown, setOptionsShown] = useState(false);

    const popoverData = {
        variant: "options",
        Source: EllipsisVertical,
        size: iconSize,
        popoverShown: optionsShown,
        setPopoverShown: setOptionsShown,
        content: <Options />
    };

    return <Popover data={popoverData} position={position} borderColor={borderColor} />;
}