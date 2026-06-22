import React from "react";

/* External Functions */
import { useImmer } from "use-immer";
import { useCallback, useState } from "react";

/* External Components */
import { Plus, Equal, EllipsisVertical, GripVertical } from "lucide-react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";

/* Internal Components */
import { OptionsPopover } from "../../ui/optionsPopover";
import { SortableItem } from "../../ui/sortableItem";

/*
    Section UX:
    First section is for classes and phonemes. User can drag and drop with the elipses on the left and edit and delete with buttons on the right. Editing pulls up a modal.
        The add class button also pulls up a modal
    Each section can be collapsed and expanded as needed
*/

export function WordGenerator() {
    const [phonemes, setPhonemes] = useState(["p", "t", "k", "q", "a", "e", "i", "o", "u"]);
    const [classes, setClasses] = useImmer([
        {
            id: 0,
            title: "C",
            phonemes: ["p", "t", "k", "q"]
        },
        {
            id: 1,
            title: "V",
            phonemes: ["a", "e", "i", "o", "u"]
        }
    ]);

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (over && active.id !== over.id) setClasses((draft) => {
            const oldIndex = draft.findIndex(_class => _class.id === active.id);
            const newIndex = draft.findIndex(_class => _class.id === over.id);

            return arrayMove(draft, oldIndex, newIndex);
        });
    }

    return (
        <div className="flex-1 flex flex-col gap-2">
            <div>
                <p className="font-bold text-4xl pl-4">
                    Word Generator
                </p>
            </div>
            <div className="flex-1 flex flex-row gap-2">
                <div className="flex flex-col flex-1 rounded-4xl bg-violet-300 p-3 gap-2">
                    <div className="flex flex-row justify-between">
                        <p className="font-semibold text-3xl ml-6">Classes and Phonemes</p>
                            <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Import Phomenes
                            </button>
                    </div>
                    {/* Class and Phoneme Display */}
                     <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext items={classes} strategy={verticalListSortingStrategy}>
                            <div className="flex flex-col rounded-4xl bg-slate-200 p-3 gap-2">
                                {classes.map((_class, classIndex) => {
                                    const classTitle = _class.title;
                                    const phonemeList = _class.phonemes.join(", ");

                                    const options = [
                                        {
                                            label: "Edit",
                                            action: () => {}
                                        },
                                        {
                                            label: "Duplicate",
                                            action: () => setClasses((draft) => { draft.splice(classIndex + 1, 0, _class) })
                                        },
                                        {
                                            label: "Copy Text",
                                            action: async () => await navigator.clipboard.writeText(`${classTitle} = ${phonemeList}`)
                                        },
                                        {
                                            label: "Delete",
                                            action: () => setClasses((draft) => { draft.splice(classIndex, 1) })
                                        }
                                    ];

                                    return (
                                        <SortableItem key={_class.id} id={_class.id}>
                                            <div className="flex flex-row justify-between bg-slate-50 rounded-full p-3 items-center">
                                                <div className="flex flex-row gap-2 items-center">
                                                    <GripVertical size={20} />
                                                    <p className="flex flex-row gap-2 items-center text-lg">
                                                        {classTitle}
                                                        <Equal size={20} />
                                                        {phonemeList}
                                                    </p>
                                                </div>
                                                <OptionsPopover iconSize={20} position="topRightTopLeft" borderColor="slate" options={options} className="self-start" />
                                            </div>
                                        </SortableItem>
                                    );
                                })}
                                <button className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 w-fit pr-3 pl-2 py-2 cursor-pointer outline-none transition-colors duration-200">
                                    <Plus />Add Class
                                </button>
                            </div>
                        </SortableContext>
                    </DndContext>
                    <p className="font-semibold text-3xl">Phonotactics</p>
                    <p className="font-semibold text-3xl">Rules</p>
                    <p>(replacements, exclusions, etc.)</p>
                </div>
                <div className="flex flex-col rounded-4xl bg-slate-50 px-5 py-3 w-100">
                    Results
                </div>
            </div>
        </div>
    );
}