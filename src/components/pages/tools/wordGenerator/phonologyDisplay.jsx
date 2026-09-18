import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* External Components */
import { GripVertical, EllipsisVertical, ChevronUp } from "lucide-react";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { useWordGenerator } from "../../../../functions/hooks";

/* Internal Components */
import { BulkAddInput } from "../../../ui/input/bulkAdd";
import { OptionsPopover } from "../../../ui/optionsPopover";

export function PhonologyDisplay() {
    const { phonologyShown, setPhonologyShown, setPhonemeModalShown, setClassModalShown, phonemes, classes, setClasses } = useWordGenerator();

    let phonemeDisplay;
    let classDisplay;

    /* This is the phonemes display if none have been created */
    if (phonemes.length === 0) phonemeDisplay = (
        <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
            <p className="text-center">
                You haven't defined any phonemes yet.<br />Add some now!
            </p>
            <button onClick={() => setPhonemeModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                Add Phoneme
            </button>
        </div>
    );
    /* This is the phonemes display if some have been created */
    else phonemeDisplay = (
        <div className="rounded-3xl bg-slate-200 max-h-50 overflow-hidden">
            <div className="p-3 max-h-50 overflow-y-auto">
                <div className="flex flex-wrap gap-2">
                    {phonemes.map((phoneme) => {
                        const options = [
                            {
                                label: "Edit",
                                action: () => {}
                            },
                            {
                                label: "Delete",
                                action: () => {}
                            }
                        ];

                        return (
                            <div key={phoneme.id} className="flex flex-row items-center bg-slate-50 rounded-full w-fit">
                                <div className="py-2 pr-1.5 pl-2.5">
                                    <GripVertical size={20} />
                                </div>
                                <p className="whitespace-pre-wrap border-x border-slate-300 p-2 h-full">
                                    {phoneme.character} = /{phoneme.transcription}/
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
    );

    /* This is the class display if none have been created */
    if (classes.length === 0) classDisplay = (
        <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
            <p className="text-center">
                You haven't defined any classes yet.<br />Add some now!
            </p>
            <button onClick={() => setClassModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                Add Class
            </button>
        </div>
    );
    /* This is the class display if some have been created */
    else classDisplay = (
        <div className="rounded-3xl bg-slate-200 max-h-50 overflow-hidden">
            <div className="p-3 max-h-50 overflow-y-auto">
                <div className="flex flex-col gap-2">
                    {classes.map((_class) => {
                        const hasMembers = _class.memberPhonemes.length > 0 || _class.memberClasses.length > 0;

                        const setMembersShown = () => {
                            setClasses((draft) => {
                                draft.find((item) => item.id === _class.id).membersShown = !_class.membersShown;
                            });
                        };

                        /* Select all member phonemes from the master phoneme list and then concat all their characters together for display */
                        const memberPhonemes = phonemes.filter((phoneme) => _class.memberPhonemes.includes(phoneme.id));
                        const memberPhonemeDisplay = memberPhonemes.map((memberPhoneme) => memberPhoneme.character).join(", ");

                        /* Select all member classes from the master class list and then concat all their identifiers together for display */
                        const memberClasses = classes.filter((possibleMember) => _class.memberClasses.includes(possibleMember.id));
                        const memberClassDisplay = memberClasses.map((memberClass) => memberClass.identifier).join(", ");

                        /* Remove phoneme or class display if empty, otherwise concat them together for display */
                        const memberDisplay = [memberPhonemeDisplay, memberClassDisplay].filter((display) => display !== "").join(", ");

                        const numMembers = _class.memberPhonemes.length + _class.memberClasses.length;

                        let membersIndicator;

                        if (hasMembers) membersIndicator = (
                            <button onClick={setMembersShown} className="flex flex-row gap-0.5 items-center text-xs text-slate-500 hover:text-violet-400 focus:text-violet-400 select-none outline-none cursor-pointer">
                                <motion.div
                                    animate={{ rotate: _class.membersShown ? 0 : 180 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <ChevronUp size={14} />
                                </motion.div>
                                {`${numMembers} ${numMembers === 1 ? "member" : "members"}`} 
                            </button>
                        );
                        else membersIndicator = (
                            <p className="text-xs text-slate-500 select-none">
                                0 members
                            </p>
                        );

                        return (
                            <div key={_class.id} className="flex flex-row items-center justify-between bg-slate-50 rounded-full">
                                <div className="py-2 pr-1 pl-2">
                                    <GripVertical size={20} />
                                </div>
                                <div className="grow flex flex-col border-x border-slate-300 p-2">
                                    <div className="flex flex-row gap-2 items-center justify-between">
                                        <p className="whitespace-pre-wrap ">
                                            {_class.name},  {_class.identifier}
                                        </p>
                                        {membersIndicator}
                                    </div>
                                    <AnimatePresence initial={false}>
                                        {_class.membersShown && (
                                            <motion.div
                                                initial={{ height: 0, transition: { duration: 0.3 } }}
                                                animate={{ height: "auto", transition: { duration: 0.3 } }}
                                                exit={{ height: 0, transition: { duration: 0.3 } }}
                                                className="text-wrap ml-3 overflow-hidden"
                                            >
                                                {memberDisplay}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                                <div className="py-2 pr-2 pl-1">
                                    <EllipsisVertical size={20} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
                <h2 className="font-semibold text-3xl ml-5">
                    Phonology
                </h2>
                <motion.button
                    animate={{ rotate: phonologyShown ? 0 : 180 }}
                    transition={{ duration: 0.3}}
                    onClick={() => setPhonologyShown(!phonologyShown)}
                    className="cursor-pointer fit-content outline-none focus:text-violet-400"
                >
                    <ChevronUp size={25} />
                </motion.button>
            </div>
            <AnimatePresence initial={false}>
                {phonologyShown && (
                    <motion.div
                        initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                        exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                        className="grid grid-cols-2 gap-2 overflow-hidden"
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-row justify-between">
                                <h3 className="font-semibold text-xl ml-5">
                                    Phonemes
                                </h3>
                                {phonemes.length > 0 && (
                                    <button onClick={() => setPhonemeModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                        Add 
                                    </button>
                                )}
                            </div>
                            {phonemeDisplay}
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-row justify-between">
                                <h3 className="font-semibold text-xl ml-5">
                                    Classes
                                </h3>
                                {classes.length > 0 && (
                                    <button onClick={() => setClassModalShown(true)} className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                        Add 
                                    </button>
                                )}
                            </div>
                            {classDisplay}
                        </div>
                        <BulkAddInput />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}