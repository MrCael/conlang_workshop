import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { useState } from "react";

/* External Components */
import { ChevronUp } from "lucide-react";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { useWordGenerator } from "../../../../../../../functions/hooks";

export function PhonotacticsSection() {
    const { visualState } = useWordGenerator();
    const syllableStructures = visualState.syllableStructures;
    const wordStructures = visualState.wordStructures;

    const [isOpen, setIsOpen] = useState(true);
    
    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
                <h2 className="font-semibold text-3xl ml-5">
                    Phonotactics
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
                        <div className="flex flex-col gap-2">
                            <h3 className="font-semibold text-xl ml-5">
                                Syllable Structures
                            </h3>
                            {syllableStructures.length === 0 ? ( /* */
                                <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5 text-base">
                                    <p className="text-center">
                                        You haven't added any syllable structures yet.<br />Add some now!
                                    </p>
                                    <button className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                        Add Syllable Structure
                                    </button>
                                </div>
                            ) : ( /* */
                                <></>
                            )}
                        </div>
                        <div className="flex flex-col gap-2">
                            <h3 className="font-semibold text-xl ml-5">
                                Word Structures
                            </h3>
                            <div className="flex-1 flex flex-col gap-3 items-center justify-center bg-slate-200 rounded-3xl p-3 pl-4.5">
                                <p className="text-center">
                                    You haven't added any word structures yet.<br />Add some now!
                                </p>
                                <button className="flex flex-row items-center bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                                    Add Word Structure
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}