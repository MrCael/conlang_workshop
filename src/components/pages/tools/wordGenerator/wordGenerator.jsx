import React from "react";

/* External Functions */
import { useImmer } from "use-immer";
import { useState, createContext, useRef } from "react";
import { motion } from "framer-motion";

/* External Components */
import { Plus, Equal, EllipsisVertical, GripVertical, ChevronUp, Heading2, Info } from "lucide-react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { useWordGenerator } from "../../../../functions/hooks";

/* Internal Components */
import { PhonemeModal } from "../../../ui/modals/wordGeneratorModals/phonemeModal";
import { ClassModal } from "../../../ui/modals/wordGeneratorModals/classModal";
import { PhonologyDisplay } from "./phonologyDisplay";
import { PhonotacticsDisplay } from "./phonotacticsDisplay";
import { RulesDisplay } from "./rulesDisplay";

export const WordGeneratorContext = createContext();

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