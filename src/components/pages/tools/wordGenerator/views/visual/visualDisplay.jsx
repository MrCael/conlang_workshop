import React from "react";

/* External Functions */
import { useState, createContext } from "react";

/* Internal Components */
import { PhonologySection } from "./sections/phonologySection";
import { PhonotacticsSection } from "./sections/phonotacticsSection";
import { RulesSection } from "./sections/rulesSection";

export const WordGeneratorContext = createContext();

export function VisualDisplay() {
    const emptyState = { phonemes: [], classes: [], syllables: [], words: [], rules: [] };

    const [visualState, setVisualState] = useState(emptyState);

    const resetDisplay = () => {
        setVisualState(emptyState);
    };

    const addPhoneme = (character, transcription) => {
        const phonemeId = crypto.randomUUID();

        setVisualState((state) => {
            /* Simply append new phoneme to the list of phonemes */
            return { ...state, phonemes: [...state.phonemes, { id: phonemeId, character, transcription: transcription || character }] };
        });

        return phonemeId;
    };

    const updatePhoneme = (id, character, transcription, assignedClassIds) => {
        setVisualState((state) => {
            return {
                ...state,
                phonemes: state.phonemes.map((phoneme) => {
                    /* Return phoneme as is if not edited */
                    if (phoneme.id !== id) return phoneme;
                    /* Return character and transcription if edited */
                    return { ...phoneme, character, transcription: transcription || character };
                }),
                classes: state.classes.map((_class) => {
                    /* Filter out deleted phoneme from the member list for this class */
                    const members = _class.members.filter((member) => member.type !== "PHONEME" || member.reference !== id);

                    /* Push edited phoneme id to the list of members if assigned to this class */
                    if (assignedClassIds.includes(_class.id)) members.push({ type: "PHONEME", id, weight: 1 });

                    /* Automatically hide members if last member was deleted */
                    return { ..._class, members, membersShown: members.length > 0 && _class.membersShown };
                })
            };
        });
    };

    const deletePhoneme = (id) => {
        setVisualState((state) => {
            return {
                ...state,
                /* Remove phoneme from list of phonemes */
                phonemes: state.phonemes.filter((phoneme) => phoneme.id !== id),
                classes: state.classes.map((_class) => {
                    /* Filter out deleted phoneme from the member list for this class */
                    const members = _class.members.filter((member) => member.type !== "PHONEME" || member.reference !== id);

                    /* Automatically hide members if last member was deleted */
                    return { ..._class, members, membersShown: members.length > 0 && _class.membersShown };
                })
            };
        });
    };

    const addClass = (name, identifier, members = []) => {
        const classId = crypto.randomUUID();

        setVisualState((state) => {
            /* Simply append class to list of classes */
            return { ...state, classes: [...state.classes, { id: classId, name, identifier: identifier || name, members, membersShown: false }]}
        });

        return classId;
    };

    const updateClass = (id, name, identifier, members = []) => {
        setVisualState((state) => {
            return {
                ...state,
                classes: state.classes.map((_class) => {
                    /* Return class as is if not edited */
                    if (_class.id !== id) return _class;
                    /* Return name, identifier, and members if edited */
                    else return { ..._class, name, identifier: identifier || name, members, membersShown: members.length > 0 && _class.membersShown };
                })
            };
        });
    };

    const deleteClass = (id) => {
        setVisualState((state) => {
            return {
                ...state,
                /* Filter out deleted class, and update all member lists for all other classes as necessary */
                classes: state.classes.filter((_class) => _class.id !== id).map((_class) => {
                    /* Filter out deleted class from the member list for this class */
                    const members = _class.members.filter((member) => member.type !== "CLASS" || member.reference !== id);

                    /* Automatically hide members if last member was deleted */
                    return { ..._class, members, membersShown: members.length > 0 && _class.membersShown };
                })
            };
        });
    };

    const addMember = (classId, type, memberId, weight = 1) => {
        setVisualState((state) => {
            return {
                ...state,
                classes: state.classes.map((_class) => {
                    /* Return class as is if it wasn't edited */
                    if (_class.id !== classId) return _class;
                    /* Simply append member to the list of members */
                    else return { ..._class, members: [..._class.members, { type, id: memberId, weight }]};
                })
            }
        });
    };

    const toggleMembers = (classId) => {
        setVisualState((state) => {
            return {
                ...state,
                classes: state.classes.map((_class) => {
                    /* Return class as is if it wasn't edited */
                    if (_class.id !== classId) return _class;
                    /* Toggle membersShown state if it was */
                    else return { ..._class, membersShown: !_class.membersShown };
                })
            }
        });
    };

    return (
        <WordGeneratorContext.Provider value={{ visualState, addPhoneme, updatePhoneme, deletePhoneme, addClass, updateClass, deleteClass, addMember, toggleMembers }}>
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