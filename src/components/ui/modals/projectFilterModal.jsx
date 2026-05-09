import React from "react";

/* External Functions */
import { useState } from "react";

/* External Functions */
import * as RSelect from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";

/* Internal Constants */
import { projectTypes } from "../../../functions/utils";

/* Internal Components */
import { Modal } from "./modal";
import { Card } from "../card";

function Select({ value, setValue, options = [] }) {
    return (
        <RSelect.Root value={value} onValueChange={setValue}>
            <RSelect.Trigger
                className="
                    flex items-center justify-between
                    w-64
                    rounded-2xl
                    border border-slate-300
                    px-3 py-2
                    text-sm text-slate-800
                    transition-colors
                    hover:border-violet-400
                    focus:outline-none
                    focus:border-violet-400
                    data-[state=open]:border-violet-400
                "
            >
                <RSelect.Value />
                <RSelect.Icon>
                    <ChevronDown className="h-4 w-4" />
                </RSelect.Icon>
            </RSelect.Trigger>
            <RSelect.Portal>
                <RSelect.Content
                    position="popper"
                    sideOffset={3}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                    className="
                        w-(--radix-select-trigger-width)
                        overflow-hidden
                        rounded-2xl
                        border border-slate-300
                        bg-slate-50
                        p-1
                        animate-in
                        fade-in
                        data-[state=closed]:animate-out
                        data-[state=closed]:fade-out
                    "
                >
                    <RSelect.Viewport className="flex flex-col gap-1">
                        {options.map(option => (
                            <RSelect.Item
                                key={option.value}
                                value={option.value}
                                className="
                                    relative
                                    flex
                                    cursor-pointer
                                    select-none
                                    items-center
                                    rounded-xl
                                    px-3 py-2
                                    text-sm text-slate-800
                                    outline-none
                                    transition-colors
                                    data-highlighted:bg-violet-100
                                    data-[state=checked]:bg-violet-100
                                "
                            >
                                <RSelect.ItemText>
                                    {option.label}
                                </RSelect.ItemText>
                                <RSelect.ItemIndicator className="ml-auto">
                                    <Check className="h-4 w-4" />
                                </RSelect.ItemIndicator>
                            </RSelect.Item>
                        ))}
                    </RSelect.Viewport>
                </RSelect.Content>
            </RSelect.Portal>
        </RSelect.Root>
    );
}

export function ProjectFilterModal({ isOpen, projectType, setIsModalOpen }) {
    const [typeId, setTypeId] = useState(projectType);

    return (
        <Modal isOpen={isOpen}>
            <Card variant="form" className="flex flex-col items-start gap-4">
                <p className="font-bold">
                    Filters
                </p>
                <div className="flex flex-col gap-2 w-full">
                    <p>
                        Project Type
                    </p>
                    <Select value={typeId} setValue={setTypeId} options={projectTypes} />
                </div>
                <div className="flex flex-row gap-4">
                    <button onClick={() => setIsModalOpen(false)} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 rounded-full px-4 py-2 cursor-pointer outline-none transition-colors">
                        Cancel
                    </button>
                    <button onClick={() => setIsModalOpen(false)} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 rounded-full px-4 py-2 cursor-pointer outline-none transition-colors">
                        Apply
                    </button>
                </div>
            </Card>
        </Modal>
    );
}

{/* Filters:
    Ancestor Of?
    Child Of?
    Last Edited Date
    Owner
    Deleted
    Visibility
    Shared

    Order By:
    Last Edited Date
    Last Edited User
    Status?
    Visibility
*/}