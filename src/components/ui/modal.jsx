import React from "react";

/* External Functions */
import { createPortal } from "react-dom";
import { forwardRef } from "react";

export const Modal = forwardRef(function Modal({ isOpen = false, children }, ref) {
    if (!isOpen) return null;

    return createPortal(
        <div ref={ref} className="fixed inset-0 flex items-center justify-center bg-slate-800/50">
            {children}
        </div>,
        document.body
    )
});