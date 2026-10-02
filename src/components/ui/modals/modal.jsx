import React from "react";

/* External Functions */
import { createPortal } from "react-dom";
import { useState } from "react";

export function Modal({ triggerRenderer, contentRenderer }) {
    const [isOpen, setIsOpen] = useState(false);

    const closeModal = () => {
        setIsOpen(false);
    };

    const openModal = () => {
        setIsOpen(true);
    };

    // const ref = useOnKeyPressed((e) => {
    //     closeModal();
    //     /* I need to find some way to reset the form here */
    // }, ["Escape"]);

    let content = null;

    if (isOpen) content = createPortal(
        <div className="fixed inset-0 flex items-center justify-center bg-slate-800/50">
            {contentRenderer(closeModal)}
        </div>,
        document.body
    );

    return (
        <>
            {triggerRenderer(openModal)}
            {content}
        </>
    );
}