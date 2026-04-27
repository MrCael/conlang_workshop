import React from "react";

/* External Functions */
import { motion } from "framer-motion";
import { useEffect } from "react";

/* External Components */
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { cn } from "../../functions/utils";

export function SavedIndicator({ title, visible, setVisible, className = "" }) {
    /* Display the save indication for 2 seconds */
    useEffect(() => {
        if (visible) {
            const timer = setTimeout(() => {
                setVisible(false);
            }, 1250);

            return () => clearTimeout(timer);
        }
    }, [visible]);

    return (
        <AnimatePresence>
            {visible && <motion.div
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.1 }}
                className={cn("border border-violet-400 text-violet-400 rounded-full px-2 ml-4 cursor-default opacity-0", className)}
            >
                {title} Saved
            </motion.div>}
        </AnimatePresence>
    );
}