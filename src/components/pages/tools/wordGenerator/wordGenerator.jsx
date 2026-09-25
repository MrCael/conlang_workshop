import React from "react";

/* External Functions */
import { useImmer } from "use-immer";
import { useState, createContext, useRef, useEffect } from "react";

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

    const scrollRef = useRef(null);

    const clearGenerator = () => {
        setClasses([]);
        setPhonemes([]);
        setSyllableStructures([]);
        setWordStructures([]);
        setRules([]);
    };

    const addPhoneme = (character, transcription) => {
        const phonemeId = crypto.randomUUID();

        setPhonemes((state) => {
            return [...state, { id: phonemeId, character, transcription: transcription || character }];
        });

        return phonemeId;
    }

    const deletePhoneme = (id) => {
        setPhonemes((state) => {
            return state.filter((phoneme) => phoneme.id !== id);
        });

        setClasses((state) => {
            return state.map((_class) => {
                const newMembers = _class.members.filter((member) => member.type !== "PHONEME" || member.id !== id);

                return { ..._class, members: newMembers, membersShown: newMembers.length > 0 };
            });
        });
    };

    const addClass = (name, identifier, members = []) => {
        const classId = crypto.randomUUID();

        setClasses((state) => {
            return [...state, { id: classId, name, identifier: identifier || name, members, membersShown: false }];
        });

        return classId;
    };

    const deleteClass = (id) => {
        setClasses((state) => {
            return state.filter(_class => _class.id !== id).map(_class => {
                const newMembers = _class.members.filter((member) => member.type !== "CLASS" || member.id !== id);

                return { ..._class, members: newMembers, membersShown: newMembers.length > 0 };
            });
        });
        
    };

    const addMember = (classId, type, memberId, weight = 1) => {
        setClasses((state) => {
            return state.map((_class) => {
                if (_class.id !== classId) return _class;
                else return { ..._class, members: [..._class.members, { type, id: memberId, weight }] };
            });
        });
    };

    const toggleMembers = (classId) => {
        setClasses((state) => {
            state.find((_class) => _class.id === classId).membersShown ^= true;
        });
    };

    return (
        <WordGeneratorContext.Provider value={{ phonologyShown, setPhonologyShown, phonemeModalShown, setPhonemeModalShown, phonemes, setPhonemes, addPhoneme, deletePhoneme, classModalShown, setClassModalShown, classes, setClasses, addClass, addMember, deleteClass, toggleMembers, phonotacticsShown, setPhonotacticsShown, syllableModalShown, setSyllableModalShown, wordModalShown, setWordModalShown, rulesShown, setRulesShown, rulesModalShown, setRulesModalShown, scrollRef }}>
            <PhonemeModal />
            <ClassModal />
            <div className="flex-1 grid grid-cols-3 gap-2">
                <div className="flex flex-col col-span-2 gap-2 min-h-0">
                    <div className="flex flex-row justify-between items-center">
                        <h1 className="font-bold text-4xl pl-4">
                            Word Generator
                        </h1>
                        <div className="flex flex-row gap-2">
                            <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Toggle Display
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