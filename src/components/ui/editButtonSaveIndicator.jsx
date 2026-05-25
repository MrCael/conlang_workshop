import React from "react";

/* External Functions */
import { useState, useRef, forwardRef, useImperativeHandle, useEffect } from "react";
import { motion } from "framer-motion";
import { cva } from "class-variance-authority";

/* External Components */
import { SquarePen } from "lucide-react";
import { AnimatePresence } from "framer-motion";

/* Internal Functions */
import { cn } from "../../functions/utils";

/* Internal Components */
import { Icon as IconButton } from "./icon";

const MotionIconButton = motion.create(IconButton);

const ANIMATE_OUT = { opacity: 0, transition: { duration: 0.1} };
const ANIMATE_IN = { opacity: 1, transition: { duration: 0.2} };

const savedIndicatorVariants = cva(
    "border rounded-full px-2 ml-4 cursor-default",
    {
        variants: {
            variant: {
                default: "border-violet-400 text-violet-400",
                defaultDark: "border-violet-500 text-violet-500"
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
);

function SavedIndicator({ variant, title, visible, className = "" }) {
    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={ANIMATE_OUT}
                    animate={ANIMATE_IN}
                    exit={ANIMATE_OUT}
                    className={cn(savedIndicatorVariants({ variant, className }))}
                >
                    {title} Saved
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export const EditButtonSaveIndicator = forwardRef(({ variant, editing, onEdit, size, title }, ref) => {
    const [savedVisible, setSavedVisible] = useState(false);

    const timeoutRef  = useRef();

    const handleSave = () => {
        setSavedVisible(true);
        clearTimeout(timeoutRef.current);

        timeoutRef.current = setTimeout(() => {
            setSavedVisible(false);
        }, 1250);
    };

    const handleEditStart = () => {
        onEdit();
        setSavedVisible(false);
        clearTimeout(timeoutRef.current);
    };

    useEffect(() => {
        return () => clearTimeout(timeoutRef.current);
    }, []);

    useImperativeHandle(ref, () => ({ handleSavedIndicator: handleSave }));

    return (
        <>
            <AnimatePresence initial={false}>
                {!editing && (
                    <MotionIconButton
                        initial={ANIMATE_OUT}
                        animate={ANIMATE_IN}
                        exit={ANIMATE_OUT}
                        variant={variant}
                        Source={SquarePen}
                        onClick={handleEditStart}
                        size={size}
                    />
                )}
            </AnimatePresence>
            <SavedIndicator variant={variant} title={title} visible={savedVisible} />
        </>
    );
});