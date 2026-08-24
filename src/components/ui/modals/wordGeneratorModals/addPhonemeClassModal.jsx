import React from "react";

/* External Functions */
import { useRef, useState, useEffect } from "react";

/* Internal Functions */
import { useWordGenerator } from "../../../../functions/hooks";
import { useOnKeyPressed } from "../../../../functions/hooks";

/* Internal Components */
import { Modal } from "../modal";
import { Card } from "../../card";
import { Input as UIInput } from "../../input/formInput";

export function AddPhonemeClassModal()  {
    const { classModalShown, setClassModalShown, setClasses, classes, defaultClassName, setDefaultClassName, defaultPhonemes, setDefaultPhonemes, defaultClassId, setDefaultClassId } = useWordGenerator();

    const [className, setClassName] = useState(defaultClassName);
    const [phonemeText, setPhonemeText] = useState(defaultPhonemes);
    const [editingId, setEditingId] = useState(defaultClassId);

    const [nameError, setNameError] = useState(null);
    const [phonemesError, setPhonemesError] = useState(null);

    const nameRef = useRef();
    const phonemesRef = useRef();

    const closeModal = () => {
        setClassName("");
        setDefaultClassName("");
        setNameError(null);

        setPhonemeText("");
        setDefaultPhonemes("");
        setPhonemesError(null);
        
        setEditingId(null);
        setDefaultClassId(null);
        setClassModalShown(false);
    };

    const modalRef = useOnKeyPressed((e) => {
        closeModal();
    }, ["Escape"]);

    const modalValidation = async () => {
        const invalidInputs = [];
        let valid = true;

        setNameError(null);
        setPhonemesError(null);

        /* Split at , and [space], filter out any empty strings, and filter out any duplicate phonemes */
        const phonemes = [...new Set(phonemeText.split(/[,\s]+/).filter((phoneme) => phoneme !== ""))];

        /* Class name must not be empty or consist only of whitespace */
        if (className.length === 0 || !/\S/.test(className)) {
            setNameError("Phoneme class must have a name");
            valid = false;
            invalidInputs.push(nameRef);
            nameRef.current.value = "";
        }

        /* Phonemes must not be empty */
        if (phonemes.length === 0) {
            setPhonemesError("You must enter at least one phoneme");
            valid = false;
            invalidInputs.push(phonemesRef);
            phonemesRef.current.value = "";
        }

        /* Class name must not already exist */
        if (classes.find((_class) => _class.name !== editingId && _class.name === className)) {
            setNameError("Class name already exists");
            valid = false;
            invalidInputs.push(nameRef);
        }

        /* Class name must not be used as phoneme */
        if (phonemes.find((phoneme) => phoneme === className) || classes.some((_class) => _class.phonemes.find((phoneme) => phoneme === className))) {
            setNameError("A phoneme cannot be used as a class name");
            valid = false;
            invalidInputs.push(nameRef);
        }

        if (!valid) invalidInputs[0].current.focus();
        else {
            if (editingId) setClasses((draft) => {
                const classIndex = draft.findIndex((_class) => _class.name === editingId);
                draft[classIndex] = { name: className, phonemes };
                
                return draft;
            });
            else setClasses((draft) => { draft.push({ name: className, phonemes}); });

            closeModal();
        }
    };

    useEffect(() => {
        if (classModalShown) {
            setClassName(defaultClassName);
            setPhonemeText(defaultPhonemes);
            setEditingId(defaultClassId);
        }
    }, [classModalShown, defaultClassName, defaultPhonemes]);

    return (
        <Modal ref={modalRef} isOpen={classModalShown}>
            <Card variant="form" className="flex flex-col items-start gap-8 pb-6">
                <p className="font-semibold text-2xl">New Phoneme Class</p>
                <div className="flex flex-col gap-2">
                    <UIInput ref={nameRef} title="Class Name" type="text" placeholder="V" defaultValue={className} onChange={setClassName} error={nameError} autoFocus />
                    <UIInput ref={phonemesRef} title="Phonemes" subTitle="Separated by , or [space]" type="text" placeholder="a, e, i, o, u" defaultValue={phonemeText} onChange={setPhonemeText} error={phonemesError} />
                </div>
                <div className="flex flex-row gap-16 self-center">
                    <button onClick={closeModal} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Cancel
                    </button>
                    <button onClick={modalValidation} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        {editingId ? "Update" : "Add"}
                    </button>
                </div>
            </Card>
        </Modal>
    );
}