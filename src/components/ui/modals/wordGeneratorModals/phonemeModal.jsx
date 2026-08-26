import React from "react";

/* External Functions */
import { useState, useRef, useEffect } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { useWordGenerator, useOnKeyPressed } from "../../../../functions/hooks";

/* Internal Components */
import { Modal } from "../modal";
import { Card } from "../../card";
import { Input as UIInput } from "../../input/formInput";
import { Checkbox } from "../../input/checkbox";

export function PhonemeModal() {
    const { phonemeModalShown, setPhonemeModalShown, phonemes, setPhonemes, classes, setClasses } = useWordGenerator();

    const [character, setCharacter] = useState("");
    const [characterError, setCharacterError] = useState(null);

    const [transcription, setTranscription] = useState(null);
    const [transcriptionError, setTranscriptionError] = useState(null);

    const [assignedClasses, setAssignedClasses] = useImmer([]);

    const characterRef = useRef(null);
    const transcriptionRef = useRef(null);

    const closeModal = () => {
        setPhonemeModalShown(false);
        setCharacter("");
        setCharacterError(null);
        setTranscription(null);
        setTranscriptionError(null);
        setAssignedClasses([]);
    };

    const modalRef = useOnKeyPressed((e) => {
        closeModal();
    }, ["Escape"]);

    const modalValidation = () => {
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
        } else if (phonemes.some((phoneme) => phoneme.character === character)) {
            setCharacterError("This character is already assigned to a phoneme");
            valid = false;
            invalidInputs.push(characterRef);
        }

        /* Check that the transcription is not already used */
        if (phonemes.some((phoneme) => phoneme.transcription === transcription)) {
            setTranscriptionError("This transcription is already assigned to a phoneme");
            valid = false;
            invalidInputs.push(transcriptionRef);
        }

        if (valid) {
            const phonemeId = phonemes.length;

            /* Add phoneme and all necessary information to the phonemes list */
            setPhonemes((draft) => {
                draft.push({ id: phonemeId, character, transcription: transcription || character });
            });

            /* For each assigned class, find it in the classes list and add the phoneme id to it */
            for (const assignedClass of assignedClasses) {
                console.log(assignedClass);
                setClasses((draft) => {
                    draft.find((_class) => _class.id == assignedClass).phonemes.push(phonemeId);
                });
            }

            closeModal();
        } else invalidInputs[0].current.focus();
    };

    return (
        <Modal ref={modalRef} isOpen={phonemeModalShown}>
            <Card variant="form" className="flex flex-col items-start gap-4">
                <p className="text-2xl font-semibold">
                    New Phoneme
                </p>
                <UIInput ref={characterRef} onChange={setCharacter} title="Character" placeholder={"ng"} error={characterError} autoFocus />
                <UIInput ref={transcriptionRef} onChange={setTranscription} title="Transcription" placeholder={"ŋ"} error={transcriptionError} />
                {classes.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <p>
                            Belongs To
                        </p>
                        <div className="flex flex-col gap-1 border border-slate-300 rounded-2xl items-start w-100 max-h-50 overflow-y-scroll p-2">
                            {classes.map((_class) => {
                                const onChange = () => {
                                    /* If selected class is in list of assigned classes then filter it out */
                                    if (assignedClasses.some((assignedClass) => assignedClass === _class.id)) setAssignedClasses((draft) => {
                                        return draft.filter((id) => id !== _class.id);
                                    });
                                    /* If selected class is not in list of assigned classes then add it to the list */
                                    else setAssignedClasses((draft) => {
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
                    <button onClick={closeModal} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Cancel
                    </button>
                    <button onClick={modalValidation} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Create
                    </button>
                </div>
            </Card>
        </Modal>
    );
}