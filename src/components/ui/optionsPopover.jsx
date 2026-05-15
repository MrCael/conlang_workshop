import React from "react";

/* External Functions */
import { useState } from "react";

/* External Components */
import { EllipsisVertical } from "lucide-react";

/* Internal Components */
import { Popover } from "./popover";

function Options({ actions, setOptionsShown }) {
    const options = [
        { label: "Open", action: actions.onOpen },
        { label: "Duplicate", action: actions.onDuplicate },
        { label: "Share", action: actions.onShare },
        { label: "Delete", action: actions.onDelete }
    ];

    return (
        <div className="flex flex-col gap-1">
            {options.map((option, index) => {
                const onClick = () => {
                    option.action();
                    setOptionsShown(false);
                };

                return (
                    <button key={index} onClick={onClick} className="w-fit h-fit hover:text-violet-400 focus:text-violet-400 cursor-pointer outline-none transition-colors duration-200">
                        {option.label}
                    </button>
                );
            })}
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
        content: <Options actions={actions} setOptionsShown={setOptionsShown} />
    };

    return <Popover data={popoverData} position={position} borderColor={borderColor} />;
}