import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* External Components */
import { AnimatePresence } from "framer-motion";
import { Info } from "lucide-react";

/* Internal Functions */
import { useWordGenerator } from "../../../functions/hooks";

export function BulkAddInput() {
    const { bulkAddShown } = useWordGenerator();

    return (
        <AnimatePresence initial={false}>
            {bulkAddShown && (
                <motion.div
                    initial={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                    animate={{ height: "auto", marginTop: 0, transition: { duration: 0.01, height: { delay: 0.01, duration: 0.3 } } }}
                    exit={{ height: 0, marginTop: -8, transition: { duration: 0.3, marginTop: { delay: 0.3, duration: 0.01 } } }}
                    className="flex flex-row gap-2 items-center col-span-2 overflow-hidden"
                >
                    <Info size={20} className="text-slate-800 cursor-pointer" /> {/* Make this a popover, also possibly adjust layout */}
                    <input type="text" placeholder="Bulk Add" className="flex-1 rounded-full px-3 py-2 outline-none bg-slate-50 border border-slate-50 focus:border-violet-400 transition-colors duration-200" />
                    <button className="bg-violet-400 border border-violet-400 hover:border-violet-500 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                        Add
                    </button>
                    {/* Add error */}
                </motion.div>
            )}
        </AnimatePresence>
    );
}