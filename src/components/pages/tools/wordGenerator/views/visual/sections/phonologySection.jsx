import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { useState } from "react";

/* External Components */
import { GripVertical, ChevronUp } from "lucide-react";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { useWordGenerator } from "../../../../../../../functions/hooks";
import { cn } from "../../../../../../../functions/utils";

/* Internal Components */
import { OptionsPopover } from "../../../../../../ui/optionsPopover";
import { Modal } from "../../../../../../ui/modals/modal";
import { PhonemeForm } from "../../../../../../ui/modals/forms/wordGeneratorForms/phonemeForm";
import { ClassForm } from "../../../../../../ui/modals/forms/wordGeneratorForms/classForm";

function PhonemeModal({ children }) {
    const [editingPhoneme, setEditingPhoneme] = useState(null);

    const setForm = (phoneme) => {
        setEditingPhoneme(phoneme);
    };

    return (
        <Modal
            triggerRenderer={(openModal) => (
                children(openModal, setForm)
            )}
            contentRenderer={(closeModal) => (
                <PhonemeForm closeModal={closeModal} phoneme={editingPhoneme} />
            )}
        />
    );
}

function ClassModal({ children }) {
    const [editingClass, setEditingClass] = useState(null);

    const setForm = (_class) => {
        setEditingClass(_class);
    };

    return (
        <Modal
            triggerRenderer={(openModal) => (
                children(openModal, setForm)
            )}
            contentRenderer={(closeModal) => (
                <ClassForm closeModal={closeModal} _class={editingClass} />
            )}
        />
    )
}

export function PhonologySection() {
    const { visualState, deletePhoneme, deleteClass, toggleMembers } = useWordGenerator();
    const phonemes = visualState.phonemes;
    const classes = visualState.classes;

    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
                <h2 className="font-semibold text-3xl ml-5">
                    Phonology
                </h2>
                <motion.button
                    animate={{ rotate: isOpen ? 0 : 180 }}
                    transition={{ duration: 0.3}}
                    onClick={() => setIsOpen(!isOpen)}
                    className="cursor-pointer fit-content outline-none focus:text-violet-400"
                >
                    <ChevronUp size={25} />
                </motion.button>
            </div>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                        exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        className="grid grid-cols-2 gap-2 overflow-hidden"
                    >
                        <PhonemeModal>
                            {(openModal, setForm) => {
                                const createPhoneme = () => {
                                    setForm(null);
                                    openModal();
                                };

                                return (
                                    <div className="flex flex-col gap-2">
                                        <div className="flex flex-row justify-between">
                                            <h3 className="font-semibold text-xl ml-5">
                                                Phonemes
                                            </h3>
                                            {phonemes.length > 0 && (
                                                <button onClick={createPhoneme} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                                    Add
                                                </button>
                                            )}
                                        </div>
                                        {phonemes.length === 0 ? ( /* If there are no existing phonemes */
                                            <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
                                                <p className="text-center">
                                                    You haven't defined any phonemes yet.<br />Add some now!
                                                </p>
                                                <button onClick={createPhoneme} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                                    Add Phoneme
                                                </button>
                                            </div>
                                        ) : ( /* If there are existing phonemes */
                                            <div className="rounded-3xl bg-slate-200 max-h-50 overflow-hidden">
                                                <div className="p-3 max-h-50 overflow-y-auto">
                                                    <div className="flex flex-wrap gap-2">
                                                        {phonemes.map((phoneme) => {
                                                            const options = [
                                                                {
                                                                    label: "Edit",
                                                                    action: () => {
                                                                        setForm(phoneme);
                                                                        openModal();
                                                                    }
                                                                },
                                                                {
                                                                    label: "Delete",
                                                                    action: () => deletePhoneme(phoneme.id)
                                                                }
                                                            ];

                                                            const phonemeDisplay = phoneme.character === phoneme.transcription ? phoneme.character : `${phoneme.character}  /  ${phoneme.transcription}`
                                                            const padding = phoneme.character === phoneme.transcription ? "px-4 py-2" : "p-2";

                                                            return (
                                                                <div key={phoneme.id} className="flex flex-row items-center bg-slate-50 rounded-full w-fit">
                                                                    <div className="py-2 pr-1.5 pl-2.5">
                                                                        <GripVertical size={20} />
                                                                    </div>
                                                                    <p className={cn("whitespace-pre-wrap border-x border-slate-300 h-full", padding)}>
                                                                        {phonemeDisplay}
                                                                    </p>
                                                                    <div className="py-2 pr-2 pl-1">
                                                                        <OptionsPopover iconSize={20} position={"topLeftTopRight"} options={options} useParentAnchor />
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            }}
                        </PhonemeModal>
                        <ClassModal>
                            {(openModal, setForm) => {
                                const createClass = () => {
                                    setForm(null);
                                    openModal();
                                };

                                return (
                                    <div className="flex flex-col gap-2">
                                        <div className="flex flex-row justify-between">
                                            <h3 className="font-semibold text-xl ml-5">
                                                Classes
                                            </h3>
                                            {classes.length > 0 && (
                                                <button onClick={createClass} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                                    Add
                                                </button>
                                            )}
                                        </div>
                                        {classes.length === 0 ? ( /* If there are no existing classes */
                                            <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
                                                <p className="text-center">
                                                    You haven't defined any classes yet.<br />Add some now!
                                                </p>
                                                <button onClick={createClass} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                                    Add Class
                                                </button>
                                            </div>
                                        ) : ( /* If there are existing classes */
                                            <div className="rounded-3xl bg-slate-200 max-h-50 overflow-hidden">
                                                <div className="p-3 max-h-50 overflow-y-auto">
                                                    <div className="flex flex-col gap-2">
                                                        {classes.map((_class) => {
                                                            const numMembers = _class.members.length;

                                                            const options = [
                                                                {
                                                                    label: "Edit",
                                                                    action: () => {
                                                                        setForm(_class);
                                                                        openModal();
                                                                    }
                                                                },
                                                                {
                                                                    label: "Delete",
                                                                    action: () => deleteClass(_class.id)
                                                                }
                                                            ];

                                                            return (
                                                                <div key={_class.id} className="flex flex-row items-center justify-between bg-slate-50 rounded-full">
                                                                    <div className="py-2 pr-1.5 pl-2.5">
                                                                        <GripVertical size={20} />
                                                                    </div>
                                                                    <div className="grow flex flex-col border-x border-slate-300 p-2 h-full">
                                                                        <div className="flex flex-row gap-2 items-center justify-between">
                                                                            <p className="whitespace-pre-wrap ">
                                                                                {_class.name} : {_class.identifier}
                                                                            </p>
                                                                            {numMembers == 0 ? ( /* If there are no existing members */
                                                                                <p className="text-xs text-slate-500 select-none">
                                                                                    0 members
                                                                                </p>
                                                                            ) : ( /* If there are existing members */
                                                                                <button onClick={() => toggleMembers(_class.id)} className="flex flex-row gap-0.5 items-center text-xs text-slate-500 hover:text-violet-400 focus:text-violet-400 select-none outline-none cursor-pointer">
                                                                                    <motion.div
                                                                                        animate={{ rotate: _class.membersShown ? 0 : 180 }}
                                                                                        transition={{ duration: 0.3 }}
                                                                                    >
                                                                                        <ChevronUp size={14} />
                                                                                    </motion.div>
                                                                                    {`${numMembers} ${numMembers === 1 ? "member" : "members"}`} 
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                        <AnimatePresence initial={false}>
                                                                            {_class.membersShown && (
                                                                                <motion.div
                                                                                    initial={{ height: 0, transition: { duration: 0.3 } }}
                                                                                    animate={{ height: "auto", transition: { duration: 0.3 } }}
                                                                                    exit={{ height: 0, transition: { duration: 0.3 } }}
                                                                                    className="text-wrap ml-3 overflow-hidden"
                                                                                >
                                                                                    {_class.members.map((member) => {
                                                                                        if (member.type === "PHONEME") return phonemes.find((phoneme) => phoneme.id === member.id)?.character;
                                                                                        else if (member.type === "CLASS") return classes.find((classItem) => classItem.id === member.id)?.identifier;
                                                                                        else return null;
                                                                                    }).filter(Boolean).join(", ")}
                                                                                </motion.div>
                                                                            )}
                                                                        </AnimatePresence>
                                                                    </div>
                                                                    <div className="py-2 pr-2 pl-1">
                                                                        <OptionsPopover iconSize={20} position={"topLeftTopRight"} options={options} useParentAnchor />
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            }}
                        </ClassModal>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}