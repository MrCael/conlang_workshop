import React from "react";

/* Internal Components */
import { Title as EditableTitle } from "../ui/editable/title";
import { Field as EditableField } from "../ui/editable/field";
import { EditableTextProvider } from "../contextProviders/editableTextProvider";

export function Project() {
    return (
        <div className="flex-1 flex flex-col mx-2 gap-2">
            <EditableTitle defaultTitle="New Project" className="self-start field-sizing-content font-bold text-4xl rounded-4xl pl-6 pr-7 pt-2 pb-3" />
            <EditableTextProvider>
                <EditableField title="Description" />
            </EditableTextProvider>
        </div>
    );
}