import React from "react";

/* External Functions */
import { useState } from "react";

/* External Components */
import { EllipsisVertical } from "lucide-react";

/* Internal Components */
import { Popover } from "./popover";

function Options({ actions }) {
    const options = [
        { label: "Open", onClick: actions.onOpen },
        { label: "Duplicate", onClick: actions.onDuplicate },
        { label: "Share", onClick: actions.onShare },
        { label: "Delete", onClick: actions.onDelete }
    ];

    return (
        <div className="flex flex-col gap-1">
            {options.map((option, index) => (
                <button key={index} onClick={option.onClick} className="w-fit h-fit hover:text-violet-400 focus:text-violet-400 cursor-pointer outline-none">
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export function OptionsPopover({ iconSize, position, borderColor, actions }) {
    const [optionsShown, setOptionsShown] = useState(false);

    const popoverData = {
        variant: "options",
        Source: EllipsisVertical,
        size: iconSize,
        popoverShown: optionsShown,
        setPopoverShown: setOptionsShown,
        content: <Options actions={actions} />
    };

    return <Popover data={popoverData} position={position} borderColor={borderColor} propagate />;
}