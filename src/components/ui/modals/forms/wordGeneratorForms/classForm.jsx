import React from "react";

/* External Functions */
import { useState, useRef, useEffect } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { useWordGenerator } from "../../../../../functions/hooks";

/* Internal Components */
import { Card } from "../../../card";
import { TextField } from "../../../input/textField";
import { Checkbox } from "../../../input/checkbox";

export function ClassForm({ closeModal, _class = null }) {
    const { visualState, addClass, updateClass } = useWordGenerator();

    const [classId, setClassId] = useState(null);

    const [className, setClassName] = useState("");
    const [classNameError, setClassNameError] = useState(null);

    const [identifier, setIdentifier] = useState("");
    const [identifierError, setIdentifierError] = useState(null);

    const [memberPhonemeIds, setMemberPhonemeIds] = useImmer([]);
    const [memberClassIds, setMemberClassIds] = useImmer([]);

    const classNameRef = useRef(null);
    const identifierRef = useRef(null);

    const phonemes = visualState.phonemes;
    const classes = visualState.classes;

    const resetForm = () => {
        setClassId(null);

        setClassName("");
        setClassNameError(null);

        setIdentifier("");
        setIdentifierError(null);

        setMemberPhonemeIds([]);
        setMemberClassIds([]);
    };

    const closeForm = () => {
        closeModal();
        resetForm();
    };

    const validateForm = () => {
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
        } else if (classes.some((_class) => _class.id !== classId && _class.name === className)) {
            setClassNameError("This class name is already defined");
            valid = false;
            invalidInputs.push(classNameRef);
        } else if (!identifier && phonemes.some((phoneme) => phoneme.character === className)) {
            setClassNameError("This class name already exists as a phoneme character");
            valid = false;
            invalidInputs.push(classNameRef);
        }

        /* Check that the identifier is not already used as an identifier or a phoneme character */
        if (classes.some((_class) => _class.id !== classId && _class.identifier === identifier)) {
            setIdentifierError("This identifier is already assigned to a class");
            valid = false;
            invalidInputs.push(identifierRef);
        } else if (phonemes.some((phoneme) => phoneme.character === identifier)) {
            setIdentifierError("This identifier already exists as a phoneme character");
            valid = false;
            invalidInputs.push(identifierRef);
        }

        if (valid) {
            const members = [
                ...memberPhonemeIds.map((phonemeId) => ({ type: "PHONEME", id: phonemeId, weight: 1 })),
                ...memberClassIds.map((classId) => ({ type: "CLASS", id: classId, weight: 1 }))
            ];

            if (classId === null) addClass(className, identifier, members);
            else updateClass(classId, className, identifier, members);

            closeForm();
        } else invalidInputs[0].current.focus();
    };

    /* Updates form state each time the _class prop is changed */
    useEffect(() => {
        if (_class === null) resetForm();
        else {
            setClassId(_class.id);

            setClassName(_class.name);
            setClassNameError(null);

            setIdentifier(_class.identifier);
            setIdentifierError(null);

            setMemberClassIds(classes.filter((classItem) => _class.members.some((member) => member.type === "CLASS" && member.reference === classItem.id)).map((classItem) => classItem.id));
            setMemberPhonemeIds(phonemes.filter((phoneme) => _class.members.some((member) => member.type === "PHONEME" && member.reference === phoneme.id)).map((phoneme) => phoneme.id));
        }
    }, [_class]);

    return (
        <Card variant="form" className="flex flex-col items-start gap-4">
            <p className="text-2xl font-semibold">
                New Class
            </p>
            <TextField ref={classNameRef} title="Name" placeholder={"Consonants"} value={className} onChange={setClassName} error={classNameError} autoFocus />
            <TextField ref={identifierRef} title="Identifier" placeholder={"C"} value={identifier} onChange={setIdentifier} error={identifierError} />
            {(classes.length > 0 || phonemes.length > 0) && (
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
                                        setMemberPhonemeIds((state) => {
                                            if (memberPhonemeIds.some((memberPhonemeId) => memberPhonemeId === phoneme.id)) return state.filter((id) => id !== phoneme.id);
                                            else return [...state, phoneme.id];
                                        });
                                    };

                                    return (
                                        <Checkbox key={phoneme.id} onChange={onChange} checked={memberPhonemeIds.includes(phoneme.id)}>
                                            {phoneme.character === phoneme.transcription ? phoneme.character : `${phoneme.character}  /  ${phoneme.transcription}`}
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
                                    if (_class.id !== classId) {
                                        const onChange = () => {
                                            setMemberClassIds((state) => {
                                                if (memberClassIds.some((assignedClassId) => assignedClassId === _class.id)) return state.filter((id) => id !== _class.id);
                                                else return [...state, _class.id];
                                            });
                                        };

                                        return (
                                            <Checkbox key={_class.id} onChange={onChange} checked={memberClassIds.includes(_class.id)}>
                                                {_class.name === _class.identifier ? _class.identifier : `${_class.name}  :  ${_class.identifier}`}
                                            </Checkbox>
                                        );
                                    }
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
            <div className="flex flex-row gap-16 self-center">
                <button onClick={closeForm} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                    Cancel
                </button>
                <button onClick={validateForm} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                    {classId === null ? "Create" : "Update"}
                </button>
            </div>
        </Card>
    );
}