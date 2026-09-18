import React from "react";

/* External Components */
import { EllipsisVertical } from "lucide-react";

/* Internal Components */
import { Popover } from "./popover";

export function OptionsPopover({ iconSize, position, borderColor, options, useParentAnchor = false, className = "" }) {
    return <Popover
        position={position}
        borderColor={borderColor}
        variant="options"
        Source={EllipsisVertical}
        size={iconSize}
        contentRenderer={({ closeModal }) => {
            return (
                <div className="flex flex-col gap-1">
                    {options.map((option, index) => {
                        const onClick = () => {
                            option.action();
                            closeModal();
                        };

                        return (
                            <button key={index} onClick={onClick} className="w-fit h-fit hover:text-violet-400 focus:text-violet-400 cursor-pointer outline-none transition-colors duration-200">
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            );
        }}
        useParentAnchor={useParentAnchor}
        className={className}
    />;
}