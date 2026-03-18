import React, { useState } from "react";

/* External Components */
import { SquarePen } from "lucide-react";

/* Internal Components */
import { Icon as IconButton } from "../ui/icon";
import { Title as EditableTitle } from "../ui/editable/title";

export function Project() {
    return (
        <div className="flex-1 flex flex-col mx-2 gap-2">
            <div className="flex flex-row items-center gap-3">
                <EditableTitle defaultTitle="New Project" className="font-bold text-4xl rounded-4xl px-4 py-2 gap-3" />
            </div>
        </div>
    );
}