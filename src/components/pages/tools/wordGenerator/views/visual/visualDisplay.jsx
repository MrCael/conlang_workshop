import React from "react";

/* External Functions */
import { useState, createContext } from "react";

/* Internal Components */
import { PhonologySection } from "./sections/phonologySection";
import { PhonotacticsSection } from "./sections/phonotacticsSection";
import { RulesSection } from "./sections/rulesSection";

export const WordGeneratorContext = createContext();

export function VisualDisplay() {
    const emptyState = { phonemes: [], classes: [], syllableStructures: [], wordStructures: [], rules: [] };

    const [visualState, setVisualState] = useState(emptyState);

    const resetDisplay = () => {
        setVisualState(emptyState);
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
        <WordGeneratorContext.Provider value={{ visualState, addPhoneme, deletePhoneme, addClass, addMember, deleteClass, toggleMembers }}>
            <div className="flex-1 relative rounded-4xl bg-violet-300">
                <div className="absolute inset-0 overflow-y-scroll rounded-4xl pr-3 pl-2 pt-3 pb-2 overflow-anchor-none">
                    <div className="flex flex-col gap-4">
                        <PhonologySection />
                        <PhonotacticsSection />
                        <RulesSection />
                    </div>
                </div>
            </div>
        </WordGeneratorContext.Provider>
    );
}