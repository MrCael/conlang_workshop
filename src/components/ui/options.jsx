import React from "react";

/* Internal Constants */
import { options } from "../../functions/utils";

export function Options() {
    return (
        <div>
            {options.map((option, index) => (
                <p key={index} className="w-fit h-fit">{option}</p>
            ))}
        </div>
    );
}