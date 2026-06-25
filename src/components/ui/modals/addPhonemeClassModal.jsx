import React from "react";

/* External Functions */
import { useRef, useState } from "react";

/* Internal Functions */
import { useWordGenerator } from "../../../functions/hooks";
import { useOnKeyPressed } from "../../../functions/hooks";

/* Internal Components */
import { Modal } from "./modal";
import { Card } from "../card";
import { Input as UIInput } from "../input/formInput";

export function AddPhonemeClassModal()  {
    const { classModalShown, setClassModalShown, allPhonemes, setAllPhonemes, setClasses, classes } = useWordGenerator();

    const [className, setClassName] = useState("");
    const [phonemes, setPhonemes] = useState("");

    const [nameError, setNameError] = useState(null);
    const [phonemesError, setPhonemesError] = useState(null);

    const nameRef = useRef();
    const phonemesRef = useRef();

    const modalRef = useOnKeyPressed((e) => {
        setClassModalShown(false);
    }, ["Escape"]);

    const modalValidation = async () => {
        const invalidInputs = [];
        let valid = true;

        setNameError(null);
        setPhonemesError(null);

        const phonemeList = phonemes.split(/[,.\s]+/);

        if (className.length === 0 || !/\S/.test(className)) {
            setNameError("Phoneme class must have a name");
            valid = false;
            invalidInputs.push(nameRef);
            nameRef.current.value = "";
        }

        if (phonemeList.length === 0) {
            setPhonemesError("You must enter at least one phoneme");
            valid = false;
            invalidInputs.push(phonemesRef);
            phonemesRef.current.value = "";
        }

        if (classes.find((_class) => _class.title === className)) {
            setNameError("Class name already exists");
            valid = false;
            invalidInputs.push(nameRef);
        }

        if (phonemeList.find((phoneme) => phoneme === className) || allPhonemes.find((phoneme) => phoneme === className)) {
            setNameError("A phoneme cannot be used as a class name");
            valid = false;
            invalidInputs.push(nameRef);
        }

        if (!valid) invalidInputs[0].current.focus();
        else {
            setClasses((draft) => {
                draft.push({ title: className, phonemes: phonemeList});
            });
            setClassModalShown(false);
        }
    };

    return (
        <Modal ref={modalRef} isOpen={classModalShown}>
            <Card variant="form" className="flex flex-col items-start gap-8 pb-6">
                <p className="font-semibold text-2xl">New Phoneme Class</p>
                <div className="flex flex-col gap-2">
                    <UIInput ref={nameRef} title="Class Name" type="text" placeholder="V" onChange={setClassName} error={nameError} autoFocus />
                    <UIInput ref={phonemesRef} title="Phonemes" type="text" placeholder="a, e, i, o, u" onChange={setPhonemes} error={phonemesError} />
                </div>
                <div className="flex flex-row gap-16 self-center">
                    <button onClick={() => setClassModalShown(false)} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Cancel
                    </button>
                    <button onClick={modalValidation} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Add
                    </button>
                </div>
            </Card>
        </Modal>
    );
}