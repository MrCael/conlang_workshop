import React from "react";

/* External Functions */
import { useImmer } from "use-immer";
import { useCallback, useState, createContext, useRef, useEffect } from "react";
import { motion } from "framer-motion";

/* External Components */
import { Plus, Equal, EllipsisVertical, GripVertical, ChevronUp } from "lucide-react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { useWordGenerator, useOnKeyPressed } from "../../../functions/hooks";

/* Internal Components */
import { OptionsPopover } from "../../ui/optionsPopover";
import { SortableItem } from "../../ui/sortableItem";
import { AddPhonemeClassModal } from "../../ui/modals/addPhonemeClassModal";
import { AddPhonotacticModal } from "../../ui/modals/addPhonotacticModal";

export const WordGeneratorContext = createContext();

/*
    Section UX:
    First section is for classes and phonemes. User can drag and drop with the elipses on the left and edit and delete with buttons on the right. Editing pulls up a modal.
        The add class button also pulls up a modal
    Each section can be collapsed and expanded as needed
*/

function PhonemeDisplay() {
    const { classesShown, setClassesShown, classes, setClasses, setClassModalShown, setDefaultClassName, setDefaultPhonemes, setDefaultClassId } = useWordGenerator();

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (over && active.id !== over.id) setClasses((draft) => {
            const oldIndex = draft.findIndex(_class => _class.name === active.id);
            const newIndex = draft.findIndex(_class => _class.name === over.id);

            return arrayMove(draft, oldIndex, newIndex);
        });
    };

    /* The following should be tested to make dragging more consistent with mobile use */
    /* const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } })); */

    let display;

    if (classes.length > 0) {
        display = (
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToParentElement]} /* sensors={sensors} */>
                <SortableContext items={classes.map((_class) => _class.name)} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-2">
                        {classes.map((_class, classIndex) => {
                            const className = _class.name;
                            const phonemes = _class.phonemes;
                            const phonemeText = phonemes.join(", ");

                            const options = [
                                {
                                    label: "Edit",
                                    action: () => {
                                        setDefaultClassName(className);
                                        setDefaultPhonemes(phonemeText);
                                        setDefaultClassId(className);
                                        setClassModalShown(true);
                                    }
                                },
                                {
                                    label: "Copy Class",
                                    action: async () => await navigator.clipboard.writeText(`${className} = ${phonemeText}`)
                                },
                                {
                                    label: "Delete",
                                    action: () => setClasses((draft) => { draft.splice(classIndex, 1) })
                                }
                            ];

                            return (
                                <SortableItem key={className} id={className}  className="flex flex-row gap-2 bg-slate-50 rounded-full p-3 items-center">
                                    <div className="flex flex-row justify-between w-full">
                                        <p className="flex flex-row gap-2 items-center text-lg">
                                            {className}
                                            <Equal size={20} />
                                            {phonemeText}
                                        </p>
                                        <OptionsPopover iconSize={20} position="topRightTopLeft" borderColor="slate" options={options} className="self-start" />
                                    </div>
                                </SortableItem>
                            );
                        })}
                    </div>
                </SortableContext>
            </DndContext>
        );
    } else {
        display = (
            <div className="flex flex-col items-center gap-4">
                <div className="flex flex-col text-lg items-center">
                    <p>
                        You have not defined any phoneme classes yet.
                    </p>
                    <p>
                        Add some now!
                    </p>
                </div>
                <button onClick={() => setClassModalShown(true)} className="flex flex-row items-center text-lg bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 w-fit pr-3 pl-2 py-2 gap-1 cursor-pointer outline-none transition-colors duration-200">
                    <Plus size={25} />Add Class
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row justify-between">
                <div className="flex flex-row gap-1 items-center">
                    <p className="font-semibold text-3xl ml-6">
                        Phoneme Classes
                    </p>
                    <motion.button
                        animate={{ rotate: classesShown ? 0 : 180 }}
                        transition={{ duration: 0.3}}
                        onClick={() => setClassesShown(!classesShown)}
                        className="cursor-pointer fit-content"
                    >
                        <ChevronUp size={25} />
                    </motion.button>
                </div>
                <div className="flex flex-row gap-2">
                    {classes.length > 0 && (
                        <button onClick={() => setClassModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 w-fit pr-3 pl-2 py-2 gap-1 cursor-pointer outline-none transition-colors duration-200">
                            <Plus />Add
                        </button>
                    )}
                    <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                        Import Classes
                    </button>
                </div>
            </div>
            {/* Allow sections to remember where they were scrolled to when re opened */}
            <AnimatePresence initial={false}>
                {classesShown && (
                    <motion.div
                        initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                        exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        className="rounded-4xl bg-slate-200 overflow-hidden"
                    >
                        <div className="flex flex-col p-3 max-h-60 gap-2 overflow-y-scroll rounded-4xl">
                            {display}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function PhonotacticsDisplay() {
    const { phonotacticsShown, setPhonotacticsShown, phonotactics, setPhonotactics, setPhonotacticsModalShown, setDefaultStructure } = useWordGenerator();

    /* Can I move this to the utils file? */
    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (over && active.id !== over.id) setPhonotactics((draft) => {
            const oldIndex = draft.findIndex(_class => _class.name === active.id);
            const newIndex = draft.findIndex(_class => _class.name === over.id);

            return arrayMove(draft, oldIndex, newIndex);
        });
    };

    /* The following should be tested to make dragging more consistent with mobile use */
    /* const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } })); */

    let display;

    console.log(phonotactics);

    if (phonotactics.length > 0) {
        display = (
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToParentElement]} /* sensors={sensors} */>
                <SortableContext items={phonotactics} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-2">
                        {phonotactics.map((phonotactic, phonotacticIndex) => {
                            const options = [
                                {
                                    label: "Edit",
                                    action: () => {
                                        setDefaultStructure(phonotactic);
                                        setPhonotacticsModalShown(true);
                                    }
                                },
                                {
                                    label: "Copy Class",
                                    action: async () => await navigator.clipboard.writeText(phonotactic)
                                },
                                {
                                    label: "Delete",
                                    action: () => setPhonotactics((draft) => { draft.splice(phonotacticIndex, 1) })
                                }
                            ];

                            return (
                                <SortableItem key={phonotactic} id={phonotactic}  className="flex flex-row gap-2 bg-slate-50 rounded-full p-3 items-center">
                                    <div className="flex flex-row justify-between w-full">
                                        <p className="flex flex-row gap-2 items-center text-lg">
                                            {className}
                                            <Equal size={20} />
                                            {phonemeText}
                                        </p>
                                        <OptionsPopover iconSize={20} position="topRightTopLeft" borderColor="slate" options={options} className="self-start" />
                                    </div>
                                </SortableItem>
                            );
                        })}
                    </div>
                </SortableContext>
            </DndContext>
        );
    } else {
        display = (
            <div className="flex flex-col items-center gap-4">
                <div className="flex flex-col text-lg items-center">
                    <p>
                        You have not defined any phonotactic patterns yet.
                    </p>
                    <p>
                        Add some now!
                    </p>
                </div>
                <button onClick={() => setClassModalShown(true)} className="flex flex-row items-center text-lg bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 w-fit pr-3 pl-2 py-2 gap-1 cursor-pointer outline-none transition-colors duration-200">
                    <Plus size={25} />Add Pattern
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row justify-between">
                <div className="flex flex-row gap-1 items-center">
                    <p className="font-semibold text-3xl ml-6">
                        Phonotactic Patterns
                    </p>
                    <motion.button
                        animate={{ rotate: phonotacticsShown ? 0 : 180 }}
                        transition={{ duration: 0.3}}
                        onClick={() => setPhonotacticsShown(!phonotacticsShown)}
                        className="cursor-pointer fit-content"
                    >
                        <ChevronUp size={25} />
                    </motion.button>
                </div>
                <div className="flex flex-row gap-2">
                    {phonotactics.length > 0 && (
                        <button onClick={() => setPhonotacticsModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 w-fit pr-3 pl-2 py-2 gap-1 cursor-pointer outline-none transition-colors duration-200">
                            <Plus />Add
                        </button>
                    )}
                    <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                        Import Patterns
                    </button>
                </div>
            </div>
            {/* Allow sections to remember where they were scrolled to when re opened */}
            <AnimatePresence initial={false}>
                {phonotacticsShown && (
                    <motion.div
                        initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                        exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        className="rounded-4xl bg-slate-200 overflow-hidden"
                    >
                        <div className="flex flex-col p-3 max-h-60 gap-2 overflow-y-scroll rounded-4xl">
                            {display}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function WordGenerator() {
    const [phonologyShown, setPhonologyShown] = useState(true);

    const [classesShown, setClassesShown] = useState(true);
    const [classes, setClasses] = useImmer([]);
    const [defaultClassName, setDefaultClassName] = useState("");
    const [defaultPhonemes, setDefaultPhonemes] = useState("");
    const [defaultClassId, setDefaultClassId] = useState(null);

    const [phonotacticsShown, setPhonotacticsShown] = useState(true);
    const [phonotactics, setPhonotactics] = useImmer([]);
    const [defaultStructure, setDefaultStructure] = useState("");

    const [classModalShown, setClassModalShown] = useState(false);
    const [phonotacticsModalShown, setPhonotacticsModalShown] = useState(false);

    const clearGenerator = () => {
        setClasses([]);
        setPhonotactics([]);
    };

    return (
        <WordGeneratorContext.Provider value={{ classesShown, setClassesShown, classes, setClasses, classModalShown, setClassModalShown, defaultClassName, setDefaultClassName, defaultPhonemes, setDefaultPhonemes, defaultClassId, setDefaultClassId, phonotactics, setPhonotactics, phonotacticsShown, setPhonotacticsShown, phonotacticsModalShown, setPhonotacticsModalShown, defaultStructure, setDefaultStructure }}>
            {/* <AddPhonemeClassModal />
            <AddPhonotacticModal /> */}
            <div className="flex-1 grid grid-cols-3 gap-2">
                <div className="flex flex-col col-span-2 gap-2">
                    <div className="flex flex-row justify-between items-center">
                        <h1 className="font-bold text-4xl pl-4">
                            Word Generator
                        </h1>
                        <button onClick={clearGenerator} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                            Clear
                        </button>
                    </div>
                    <div className="flex flex-col flex-1 rounded-4xl bg-violet-300 px-2 py-3 gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-row gap-2">
                                <h2 className="font-semibold text-3xl ml-5">
                                    Phonology
                                </h2>
                                <motion.button
                                    animate={{ rotate: phonologyShown ? 0 : 180 }}
                                    transition={{ duration: 0.3}}
                                    onClick={() => setPhonologyShown(!phonologyShown)}
                                    className="cursor-pointer fit-content"
                                >
                                    <ChevronUp size={25} />
                                </motion.button>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col gap-2">
                                    <h3 className="font-semibold text-xl ml-5">
                                        Phonemes
                                    </h3>
                                    <div className="flex flex-col gap-2 text-center bg-slate-200 rounded-3xl p-3 pl-4.5">
                                        <p>You have not defined any phonemes yet.</p>
                                        <p>Add some now!</p>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <h3 className="font-semibold text-xl ml-5">
                                        Classes
                                    </h3>
                                    <div className="flex flex-col gap-2 text-center bg-slate-200 rounded-3xl p-3 pl-4.5">
                                        <p>You have not defined any classes yet.</p>
                                        <p>Add some now!</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* <PhonemeDisplay />
                        <PhonotacticsDisplay />                        
                        <p className="font-semibold text-3xl ml-6">Rules</p>
                        <p>(replacements, exclusions, etc.)</p> */}
                    </div>
                </div>
                <div className="flex flex-col col-span-1 gap-2">
                    <div className="flex flex-row gap-2 justify-end">
                        <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                            Export
                        </button>
                        <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                            Clear
                        </button>
                    </div>
                    <div className="flex-1 flex flex-col rounded-4xl bg-slate-50 px-5 py-3">
                        Results
                    </div>
                </div>
            </div>
        </WordGeneratorContext.Provider>
    );
}