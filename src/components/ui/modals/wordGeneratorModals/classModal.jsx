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

export function ClassModal() {
    const { classModalShown, setClassModalShown, classes, addClass, phonemes } = useWordGenerator();

    const [className, setClassName] = useState("");
    const [classNameError, setClassNameError] = useState(null);

    const [identifier, setIdentifier] = useState("");
    const [identifierError, setIdentifierError] = useState(null);

    const [memberPhonemeIds, setMemberPhonemeIds] = useImmer([]);
    const [memberClassIds, setMemberClassIds] = useImmer([]);

    const classNameRef = useRef(null);
    const identifierRef = useRef(null);

    const closeModal = () => {
        setClassModalShown(false);
        setClassName("");
        setClassNameError(null);
        setIdentifier(null);
        setIdentifierError(null);
        setMemberPhonemeIds([]);
        setMemberClassIds([]);
    };
    
    const modalRef = useOnKeyPressed((e) => {
        closeModal();
    }, ["Escape"]);

    const modalValidation = () => {
        const invalidInputs = [];
        let valid = true;

        setClassNameError(null);
        setIdentifierError(null);

        /* TODO: Make sure these validations are the same as in the text analyzer */
        /* Check that the user entered a class name, that is contains no whitespace, and that it is not already used as a class name or a phoneme character (the later only if identifier is not entered) */
        if (className === "") {
            setClassNameError("You must enter a class name");
            valid = false;
            invalidInputs.push(classNameRef);
        } else if (/\s/.test(className)) {
            setClassNameError("Your class name must not contain any whitespace");
            valid = false;
            invalidInputs.push(classNameRef);
        } else if (classes.some((_class) => _class.name === className)) {
            setClassNameError("This class name is already defined");
            valid = false;
            invalidInputs.push(classNameRef);
        } else if (!identifier && phonemes.some((phoneme) => phoneme.character === className)) {
            setClassNameError("This symbol already exists as a phoneme character");
            valid = false;
            invalidInputs.push(classNameRef);
        }

        /* Check that the identifier is not already used as an identifier or a phoneme character */
        if (classes.some((_class) => _class.identifier === identifier)) {
            setIdentifierError("This identifier is already assigned to a class");
            valid = false;
            invalidInputs.push(identifierRef);
        } else if (phonemes.some((phoneme) => phoneme.character === identifier)) {
            setIdentifierError("This identifier already exists as a phoneme character");
            valid = false;
            invalidInputs.push(identifierRef);
        }

        if (valid) {
            const memberPhonemes = memberPhonemeIds.map((phonemeId) => ({ type: "PHONEME", id: phonemeId, weight: 1 }));
            const memberClasses = memberClassIds.map((classId) => ({ type: "CLASS", id: classId, weight: 1 }));
            addClass(className, identifier, [...memberPhonemes, ...memberClasses]);

            closeModal();
        } else invalidInputs[0].current.focus();
    };

    return (
        <Modal ref={modalRef} isOpen={classModalShown}>
            <Card variant="form" className="flex flex-col items-start gap-4">
                <p className="text-2xl font-semibold">
                    New Class
                </p>
                <UIInput ref={classNameRef} onChange={setClassName} title="Name" placeholder={"Consonants"} error={classNameError} autoFocus />
                <UIInput ref={identifierRef} onChange={setIdentifier} title="Identifier" placeholder={"C"} error={identifierError} />
                {(classes.length > 0 || phonemes.length > 0) && ( /* Add condition to check if the only existing class is the one being edited */
                    <div className="flex flex-col gap-2">
                        <p>
                            Members
                        </p>
                        <div className="flex flex-col gap-2 border border-slate-300 rounded-2xl items-start w-100 max-h-50 overflow-y-scroll px-3 py-2">
                            {phonemes.length > 0 && (
                                <div className="flex flex-col gap-1">
                                    <h4 className="font-semibold">
                                        Phonemes
                                    </h4>
                                    {phonemes.map((phoneme) => {
                                        const onChange = () => {
                                            /* If selected class is in list of assigned classes then filter it out  */
                                            if (memberPhonemeIds.some((memberPhonemeId) => memberPhonemeId === phoneme.id)) setMemberPhonemeIds((state) => {
                                                return state.filter((id) => id !== phoneme.id);
                                            });
                                            /* If selected class is not in list of assigned classes then add it to the list */
                                            else setMemberPhonemeIds((state) => {
                                                state.push(phoneme.id);
                                            });
                                        };

                                        const phonemeDisplay = phoneme.character === phoneme.transcription ? phoneme.character : `${phoneme.character}  /  ${phoneme.transcription}`

                                        return (
                                            <Checkbox key={phoneme.id} onChange={onChange}>
                                                {phonemeDisplay}
                                            </Checkbox>
                                        );
                                    })}
                                </div>
                            )}
                            {classes.length > 0 && (
                                <div className="flex flex-col gap-1">
                                    <h4 className="font-semibold">
                                        Classes
                                    </h4>
                                    {classes.map((_class) => {
                                        const onChange = () => {
                                            /* If selected class is in list of assigned classes then filter it out  */
                                            if (memberClassIds.some((assignedClassId) => assignedClassId === _class.id)) setMemberClassIds((state) => {
                                                return state.filter((id) => id !== _class.id);
                                            });
                                            /* If selected class is not in list of assigned classes then add it to the list */
                                            else setMemberClassIds((state) => {
                                                state.push(_class.id);
                                            });
                                        };

                                        const classDisplay = _class.name === _class.identifier ? _class.identifier : `${_class.name}  :  ${_class.identifier}`

                                        return (
                                            <Checkbox key={_class.id} onChange={onChange}>
                                                {classDisplay}
                                            </Checkbox>
                                        );
                                    })}
                                </div>
                            )}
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