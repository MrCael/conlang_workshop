import React from "react";

/* External Functions */
import { useState, useRef, useEffect } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { useWordGenerator } from "../../../../../functions/hooks";

/* Internal Components */
import { Card } from "../../../card";
import { InputField } from "../../../input/inputField";
import { Checkbox } from "../../../input/checkbox";

export function PhonemeForm({ closeModal, phoneme = null }) {
    const { visualState, addPhoneme, addMember, updatePhoneme } = useWordGenerator();

    const [id, setId] = useState(null);

    const [character, setCharacter] = useState("");
    const [characterError, setCharacterError] = useState(null);

    const [transcription, setTranscription] = useState("");
    const [transcriptionError, setTranscriptionError] = useState(null);

    const [assignedClassIds, setAssignedClassIds] = useImmer([]);

    const characterRef = useRef(null);
    const transcriptionRef = useRef(null);

    const phonemes = visualState.phonemes;
    const classes = visualState.classes;

    const resetForm = () => {
        setId(null);
        
        setCharacter("");
        setCharacterError(null);

        setTranscription("");
        setTranscriptionError(null);

        setAssignedClassIds([]);
    };

    const closeForm = () => {
        closeModal();
        resetForm();
    };

    const validateForm = () => {
        const invalidInputs = [];
        let valid = true;

        setCharacterError(null);
        setTranscriptionError(null);

        /* Check that the user entered a character, that is contains no whitespace, and that it is not already used */
        if (character === "") {
            setCharacterError("You must enter a character");
            valid = false;
            invalidInputs.push(characterRef);
        } else if (/\s/.test(character)) {
            setCharacterError("Your character must not contain any whitespace");
            valid = false;
            invalidInputs.push(characterRef);
        } else if (phonemes.some((phoneme) => phoneme.character === character && phoneme.id !== id)) {
            setCharacterError("This character is already assigned to a phoneme");
            valid = false;
            invalidInputs.push(characterRef);
        }

        /* Check that the transcription is not already used */
        // if (phonemes.some((phoneme) => phoneme.transcription === transcription && phoneme.id !== id)) {
        //     setTranscriptionError("This transcription is already assigned to a phoneme");
        //     valid = false;
        //     invalidInputs.push(transcriptionRef);
        // }

        if (valid) {
            if (id === null) {
                const phonemeId = addPhoneme(character, transcription);

                /* For each assigned class, find it in the classes list and add the phoneme id to it */
                for (const assignedClassId of assignedClassIds) {
                    addMember(assignedClassId, "PHONEME", phonemeId, 1);
                }
            } else updatePhoneme(id, character, transcription || character, assignedClassIds);

            closeForm();
        } else invalidInputs[0].current.focus();
    };

    /* Updates form state each time the phoneme prop is changed */
    useEffect(() => {
        if (phoneme === null) resetForm();
        else {
            setId(phoneme.id);

            setCharacter(phoneme.character);
            setCharacterError(null);

            setTranscription(phoneme.transcription);
            setTranscriptionError(null);

            setAssignedClassIds(classes.filter((_class) => _class.members.some((member) => member.type === "PHONEME" && member.id === phoneme.id)).map((_class) => _class.id));
        }
    }, [phoneme]);

    return (
        <Card variant="form" className="flex flex-col items-start gap-4">
            <p className="text-2xl font-semibold">
                New Phoneme
            </p>
            {/* Next thing is to refactor these components to allow them to be prefilled with text */}
            <InputField ref={characterRef} onChange={setCharacter} title="Character" placeholder={"ng"} value={character} error={characterError} autoFocus />
            <InputField ref={transcriptionRef} onChange={setTranscription} title="Transcription" placeholder={"ŋ"} value={transcription} error={transcriptionError} />
            {classes.length > 0 && (
                <div className="flex flex-col gap-2">
                    <p>
                        Belongs To
                    </p>
                    <div className="flex flex-col gap-1 border border-slate-300 rounded-2xl items-start w-100 max-h-50 overflow-y-scroll p-2">
                        {classes.map((_class) => {
                            const onChange = () => {
                                /* If selected class is in list of assigned classes then filter it out */
                                if (assignedClassIds.some((assignedClassId) => assignedClassId === _class.id)) setAssignedClassIds((draft) => {
                                    return draft.filter((id) => id !== _class.id);
                                });
                                /* If selected class is not in list of assigned classes then add it to the list */
                                else setAssignedClassIds((draft) => {
                                    draft.push(_class.id);
                                });
                            };

                            return (
                                <Checkbox key={_class.id} onChange={onChange}>
                                    {_class.name}, {_class.identifier}
                                </Checkbox>
                            );
                        })}
                    </div>
                </div>
            )}
            <div className="flex flex-row gap-16 self-center">
                <button onClick={closeForm} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                    Cancel
                </button>
                <button onClick={validateForm} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                    Create
                </button>
            </div>
        </Card>
    );
}