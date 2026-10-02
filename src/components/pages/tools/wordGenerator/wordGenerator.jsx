import React from "react";

/* External Functions */
import { useImmer } from "use-immer";
import { useState, createContext, useRef, useEffect } from "react";

/* Internal Components */
import { PhonologyDisplay } from "./phonologyDisplay";
import { PhonotacticsDisplay } from "./phonotacticsDisplay";
import { RulesDisplay } from "./rulesDisplay";

export const WordGeneratorContext = createContext();

export function WordGenerator() {
    /* Empty State Objects */
    const emptyActiveState = { phonemes: [], classes: [], syllableStructures: [], wordStructures: [], rules: [] };
    const emptyVisualState = { ...emptyActiveState, phonologyShown: true, phonotacticsShown: true, rulesShown: true };

    /* Revised State Variables */
    const [activeState, setActiveState] = useState(emptyActiveState);
    const [visualState, setVisualState] = useState(emptyVisualState);
    const [textState, setTextState] = useState("");


    /* Phonotactics Section State Variables */
    const [syllableModalShown, setSyllableModalShown] = useState(false);
    const [wordModalShown, setWordModalShown] = useState(false);

    /* Rules Section State Variables */
    const [rulesModalShown, setRulesModalShown] = useState(false);

    const scrollRef = useRef(null);

    const clearGenerator = () => {
        setActiveState(emptyActiveState);
        setVisualState(emptyVisualState);
        setTextState("");
    };

    const addPhoneme = (character, transcription) => {
        const phonemeId = crypto.randomUUID();

        setVisualState((state) => {
            return { ...state, phonemes: [...state.phonemes, { id: phonemeId, character, transcription: transcription || character }] };
        });

        return phonemeId;
    }

    const deletePhoneme = (id) => {
        setVisualState((state) => {
            return {
                ...state,
                phonemes: state.phonemes.filter((phoneme) => phoneme.id !== id),
                classes: state.classes.map((_class) => {
                    const newMembers = _class.members.filter((member) => member.type !== "PHONEME" || member.id !== id);

                    return { ..._class, members: newMembers, membersShown: newMembers.length > 0 };
                })
            };
        });
    };

    const addClass = (name, identifier, members = []) => {
        const classId = crypto.randomUUID();

        setVisualState((state) => {
            return { ...state, classes: [...state.classes, { id: classId, name, identifier: identifier || name, members, membersShown: false }]}
        });

        return classId;
    };

    const deleteClass = (id) => {
        setVisualState((state) => {
            return {
                ...state,
                classes: state.classes.filter((_class) => _class.id !== id).map((_class) => {
                    const newMembers = _class.members.filter((member) => member.type !== "CLASS" || member.id !== id);

                    return { ..._class, members: newMembers, membersShown: newMembers.length > 0 };
                })
            };
        });
    };

    const addMember = (classId, type, memberId, weight = 1) => {
        setVisualState((state) => {
            return {
                ...state,
                classes: state.classes.map((_class) => {
                    if (_class.id !== classId) return _class;
                    else return { ..._class, members: [..._class.members, { type, id: memberId, weight }]};
                })
            }
        });
    };

    /* XOR the current value with true to toggle inline */
    const toggleMembers = (classId) => {
        setVisualState((state) => {
            return {
                ...state,
                classes: state.classes.map((_class) => {
                    if (_class.id === classId) return { ..._class, membersShown: !_class.membersShown };
                    else return _class;
                })
            }

        });
    };

    return (
        <WordGeneratorContext.Provider value={{ visualState, addPhoneme, deletePhoneme, addClass, addMember, deleteClass, toggleMembers, syllableModalShown, setSyllableModalShown, wordModalShown, setWordModalShown, rulesModalShown, setRulesModalShown, scrollRef }}>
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