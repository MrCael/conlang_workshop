import React from "react";

/* External Functions */
import { useState, useRef } from "react";
import { useImmer } from "use-immer";

/* Internal Functions */
import { useWordGenerator, useOnKeyPressed } from "../../../../functions/hooks";

/* Internal Components */
import { Modal } from "../modal";
import { Card } from "../../card";
import { Input as UIInput } from "../../input/formInput";

export function PhonemeModal() {
    const { phonemeModalShown, setPhonemeModalShown } = useWordGenerator();

    const [phoneme, setPhoneme] = useState(null);
    const [phonemeError, setPhonemeError] = useState(null);
    const [romanization, setRomanization] = useState(null);
    const [classes, setClasses] = useImmer([]);

    const phonemeRef = useRef(null);

    const closeModal = () => {
        setPhonemeModalShown(false);
        setPhoneme(null);
        setPhonemeError(null);
        setRomanization(null);
        setClasses([]);
    };

    const modalRef = useOnKeyPressed((e) => {
        closeModal();
    }, ["Escape"]);

    return (
        <Modal ref={modalRef} isOpen={phonemeModalShown}>
            <Card variant="form" className="flex flex-col gap-4">
                <UIInput ref={phonemeRef} onChange={setPhoneme} title="Phoneme" placeholder={"ŋ"} error={phonemeError} autoFocus />
                <UIInput onChange={setRomanization} title="Romanization" placeholder={"ng"} />
                <div className="flex flex-row gap-16 self-center">
                    <button onClick={closeModal} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Cancel
                    </button>
                    <button onClick={() => {}} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Create
                    </button>
                </div>
            </Card>
        </Modal>
    );
}