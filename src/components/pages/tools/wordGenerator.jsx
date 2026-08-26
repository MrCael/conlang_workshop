import React from "react";

/* External Functions */
import { useImmer } from "use-immer";
import { useCallback, useState, createContext, useRef, useEffect } from "react";
import { motion } from "framer-motion";

/* External Components */
import { Plus, Equal, EllipsisVertical, GripVertical, ChevronUp, Heading2, Info } from "lucide-react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { useWordGenerator, useOnKeyPressed, useUpdateEffect } from "../../../functions/hooks";
import { cn } from "../../../functions/utils";

/* Internal Components */
import { PhonemeModal } from "../../ui/modals/wordGeneratorModals/phonemeModal";
import { ClassModal } from "../../ui/modals/wordGeneratorModals/classModal";

export const WordGeneratorContext = createContext();

function BulkAddInput() {
    const { bulkAddShown } = useWordGenerator();

    return (
        <AnimatePresence initial={false}>
            {bulkAddShown && (
                <motion.div
                    initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                    animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                    exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                    className="flex flex-row gap-2 items-center col-span-2 overflow-hidden"
                >
                    <Info size={20} className="text-slate-800 cursor-pointer" /> {/* Make this a popover, also possibly adjust layout */}
                    <input type="text" placeholder="Bulk Add" className="flex-1 rounded-full px-3 py-2 outline-none bg-slate-50 border border-slate-50 focus:border-violet-400 transition-colors duration-200" />
                    <button className="bg-violet-400 border border-violet-400 hover:border-violet-500 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                        Add
                    </button>
                    {/* Add error */}
                </motion.div>
            )}
        </AnimatePresence>
    );
}

function PhonologyDisplay() {
    const { phonologyShown, setPhonologyShown, setPhonemeModalShown, setClassModalShown, phonemes, classes, setClasses } = useWordGenerator();

    let phonemeDisplay;
    let classDisplay;

    /* This is the phonemes display if none have been created */
    if (phonemes.length === 0) phonemeDisplay = (
        <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
            <p className="text-center">
                You haven't defined any phonemes yet.<br />Add some now!
            </p>
            <button onClick={() => setPhonemeModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                Add Phoneme
            </button>
        </div>
    );
    /* This is the phonemes display if some have been created */
    else phonemeDisplay = (
        <div className="rounded-3xl bg-slate-200 max-h-50 overflow-hidden">
            <div className="p-3 max-h-50 overflow-y-auto">
                <div className="flex flex-wrap gap-2">
                    {phonemes.map((phoneme) => (
                        <div key={phoneme.id} className="flex flex-row items-center bg-slate-50 rounded-full w-fit">
                            <div className="py-2 pr-1 pl-2">
                                <GripVertical size={20} />
                            </div>
                            <p className="whitespace-pre-wrap border-x border-slate-300 p-2">
                                {phoneme.character} = /{phoneme.transcription}/
                            </p>
                            <div className="py-2 pr-2 pl-1">
                                <EllipsisVertical size={20} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    /* This is the class display if none have been created */
    if (classes.length === 0) classDisplay = (
        <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
            <p className="text-center">
                You haven't defined any classes yet.<br />Add some now!
            </p>
            <button onClick={() => setClassModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                Add Class
            </button>
        </div>
    );
    /* This is the class display if some have been created */
    else classDisplay = (
        <div className="rounded-3xl bg-slate-200 max-h-50 overflow-hidden">
            <div className="p-3 max-h-50 overflow-y-auto">
                <div className="flex flex-col gap-2">
                    {classes.map((_class) => {
                        const hasMembers = _class.memberPhonemes.length > 0 || _class.memberClasses.length > 0;

                        const setMembersShown = () => {
                            setClasses((draft) => {
                                draft.find((item) => item.id === _class.id).membersShown = !_class.membersShown;
                            });
                        };

                        /* Select all member phonemes from the master phoneme list and then concat all their characters together for display */
                        const memberPhonemes = phonemes.filter((phoneme) => _class.memberPhonemes.includes(phoneme.id));
                        const memberPhonemeDisplay = memberPhonemes.map((memberPhoneme) => memberPhoneme.character).join(", ");

                        /* Select all member classes from the master class list and then concat all their identifiers together for display */
                        const memberClasses = classes.filter((possibleMember) => _class.memberClasses.includes(possibleMember.id));
                        const memberClassDisplay = memberClasses.map((memberClass) => memberClass.identifier).join(", ");

                        /* Remove phoneme or class display if empty, otherwise concat them together for display */
                        const memberDisplay = [memberPhonemeDisplay, memberClassDisplay].filter((display) => display !== "").join(", ");

                        const numMembers = _class.memberPhonemes.length + _class.memberClasses.length;

                        let membersIndicator;

                        if (hasMembers) membersIndicator = (
                            <button onClick={setMembersShown} className="flex flex-row gap-0.5 items-center text-xs text-slate-500 hover:text-violet-400 focus:text-violet-400 select-none outline-none cursor-pointer">
                                <motion.div
                                    animate={{ rotate: _class.membersShown ? 0 : 180 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <ChevronUp size={14} />
                                </motion.div>
                                {`${numMembers} ${numMembers === 1 ? "member" : "members"}`} 
                            </button>
                        );
                        else membersIndicator = (
                            <p className="text-xs text-slate-500 select-none">
                                0 members
                            </p>
                        );

                        return (
                            <div key={_class.id} className="flex flex-row items-center justify-between bg-slate-50 rounded-full">
                                <div className="py-2 pr-1 pl-2">
                                    <GripVertical size={20} />
                                </div>
                                <div className="grow flex flex-col border-x border-slate-300 p-2">
                                    <div className="flex flex-row gap-2 items-center justify-between">
                                        <p className="whitespace-pre-wrap ">
                                            {_class.name},  {_class.identifier}
                                        </p>
                                        {membersIndicator}
                                    </div>
                                    <AnimatePresence initial={false}>
                                        {_class.membersShown && (
                                            <motion.div
                                                initial={{ height: 0, transition: { duration: 0.3 } }}
                                                animate={{ height: "auto", transition: { duration: 0.3 } }}
                                                exit={{ height: 0, transition: { duration: 0.3 } }}
                                                className="text-wrap ml-3 overflow-hidden"
                                            >
                                                {memberDisplay}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                                <div className="py-2 pr-2 pl-1">
                                    <EllipsisVertical size={20} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
                <h2 className="font-semibold text-3xl ml-5">
                    Phonology
                </h2>
                <motion.button
                    animate={{ rotate: phonologyShown ? 0 : 180 }}
                    transition={{ duration: 0.3}}
                    onClick={() => setPhonologyShown(!phonologyShown)}
                    className="cursor-pointer fit-content outline-none focus:text-violet-400"
                >
                    <ChevronUp size={25} />
                </motion.button>
            </div>
            <AnimatePresence initial={false}>
                {phonologyShown && (
                    <motion.div
                        initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                        exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        className="grid grid-cols-2 gap-2 overflow-hidden"
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-row justify-between">
                                <h3 className="font-semibold text-xl ml-5">
                                    Phonemes
                                </h3>
                                {phonemes.length > 0 && (
                                    <button onClick={() => setPhonemeModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                        Add 
                                    </button>
                                )}
                            </div>
                            {phonemeDisplay}
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-row justify-between">
                                <h3 className="font-semibold text-xl ml-5">
                                    Classes
                                </h3>
                                {classes.length > 0 && (
                                    <button onClick={() => setClassModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                        Add 
                                    </button>
                                )}
                            </div>
                            {classDisplay}
                        </div>
                        <BulkAddInput />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function PhonotacticsDisplay() {
    const { phonotacticsShown, setPhonotacticsShown } = useWordGenerator();
    
    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
                <h2 className="font-semibold text-3xl ml-5">
                    Phonotactics
                </h2>
                <motion.button
                    animate={{ rotate: phonotacticsShown ? 0 : 180 }}
                    transition={{ duration: 0.3}}
                    onClick={() => setPhonotacticsShown(!phonotacticsShown)}
                    className="cursor-pointer fit-content outline-none focus:text-violet-400"
                >
                    <ChevronUp size={25} />
                </motion.button>
            </div>
            <AnimatePresence initial={false}>
                {phonotacticsShown && (
                    <motion.div
                        initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                        exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        className="grid grid-cols-2 gap-2 overflow-hidden"
                    >
                        <div className="flex flex-col gap-2">
                            <h3 className="font-semibold text-xl ml-5">
                                Syllable Structures
                            </h3>
                            <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5 text-base">
                                <p className="text-center">
                                    You haven't added any syllable structures yet.<br />Add some now!
                                </p>
                                <button className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                    Add Syllable Structure
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <h3 className="font-semibold text-xl ml-5">
                                Word Structures
                            </h3>
                            <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
                                <p className="text-center">
                                    You haven't added any word structures yet.<br />Add some now!
                                </p>
                                <button className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                    Add Word Structure
                                </button>
                            </div>
                        </div>
                        <BulkAddInput />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function RulesDisplay() {
    const { rulesShown, setRulesShown, scrollRef } = useWordGenerator();

    const titleRef = useRef(null);

    useUpdateEffect(() => {
        const titleElement = titleRef?.current;

        if (titleElement) titleElement.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [rulesShown]);

    return (
        <div className="flex flex-col gap-2">
            <div ref={titleRef} className="flex flex-row gap-2">
                <h2 className="font-semibold text-3xl ml-5">
                    Rules
                </h2>
                <motion.button
                    animate={{ rotate: rulesShown ? 0 : 180 }}
                    transition={{ duration: 0.3}}
                    onClick={() => setRulesShown(!rulesShown)}
                    className="cursor-pointer fit-content outline-none focus:text-violet-400"
                >
                    <ChevronUp size={25} />
                </motion.button>
            </div>
            <AnimatePresence initial={false}>
                {rulesShown && (
                    <motion.div
                        initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                        exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        className="flex flex-col gap-2 overflow-hidden"
                    >
                        <div className="flex-1 flex flex-col gap-3 bg-slate-200 rounded-4xl text-lg items-center justify-center p-3 pl-4.5">
                            <p className="text-center">
                                You haven't added any rules yet.<br />Add some now!
                            </p>
                            <button className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Add Rule
                            </button>
                        </div>
                        <BulkAddInput />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function WordGenerator() {
    /* Phonology Section State Variables */
    const [phonologyShown, setPhonologyShown] = useState(true);
    const [phonemeModalShown, setPhonemeModalShown] = useState(false);
    const [phonemes, setPhonemes] = useImmer([]);
    const [classModalShown, setClassModalShown] = useState(false);
    const [classes, setClasses] = useImmer([]);

    /* Phonotactics Section State Variables */
    const [phonotacticsShown, setPhonotacticsShown] = useState(true);
    const [syllableModalShown, setSyllableModalShown] = useState(false);
    const [syllableStructures, setSyllableStructures] = useImmer([]);
    const [wordModalShown, setWordModalShown] = useState(false);
    const [wordStructures, setWordStructures] = useImmer([]);

    /* Rules Section State Variables */
    const [rulesShown, setRulesShown] = useState(true);
    const [rulesModalShown, setRulesModalShown] = useState(false);
    const [rules, setRules] = useImmer([]);

    /* Bulk Add State Variables */
    const [bulkAddShown, setBulkAddShown] = useState(false);

    const scrollRef = useRef(null);

    const clearGenerator = () => {};

    return (
        <WordGeneratorContext.Provider value={{ phonologyShown, setPhonologyShown, phonemeModalShown, setPhonemeModalShown, phonemes, setPhonemes, classModalShown, setClassModalShown, classes, setClasses, phonotacticsShown, setPhonotacticsShown, syllableModalShown, setSyllableModalShown, wordModalShown, setWordModalShown, rulesShown, setRulesShown, rulesModalShown, setRulesModalShown, bulkAddShown, setBulkAddShown, scrollRef }}>
            <PhonemeModal />
            <ClassModal />
            <div className="flex-1 grid grid-cols-3 gap-2">
                <div className="flex flex-col col-span-2 gap-2 min-h-0">
                    <div className="flex flex-row justify-between items-center">
                        <h1 className="font-bold text-4xl pl-4">
                            Word Generator
                        </h1>
                        <div className="flex flex-row gap-2">
                            <button onClick={() => setBulkAddShown(!bulkAddShown)} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                {bulkAddShown ? 'Hide' : 'Show'} Bulk Add
                            </button>
                            <button onClick={clearGenerator} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Clear
                            </button>
                        </div>
                    </div>
                    {/* REF: Scroll content without scrolling background */}
                    <div className="flex-1 relative rounded-4xl bg-violet-300">
                        <div ref={scrollRef} className="absolute inset-0 overflow-y-scroll rounded-4xl pr-3 pl-2 pt-3 pb-2 overflow-anchor-none">
                            <div className="flex flex-col gap-4">
                                <PhonologyDisplay />
                                <PhonotacticsDisplay />
                                <RulesDisplay />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col col-span-1 gap-2">
                    <div className="flex flex-row justify-between items-center">
                        <h1 className="font-bold text-4xl pl-4">
                            Results
                        </h1>
                        <div className="flex flex-row gap-2">
                            <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Export
                            </button>
                            <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Clear
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 flex flex-col rounded-4xl bg-slate-50 px-5 py-3 overflow-hidden"></div>
                </div>
            </div>
        </WordGeneratorContext.Provider>
    );
}