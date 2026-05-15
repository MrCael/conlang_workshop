import React from "react";

/* External Functions */
import { useState, useRef } from "react";

/* Internal Functions */
import { useOnKeyPressed } from "../../../functions/hooks";
import { extendTextBox } from "../../../functions/utils";

/* Internal Components */
import { Modal } from "./modal";
import { Card } from "../card";
import { Input as UIInput } from "../input/formInput";

export function CreateProjectModal({ isOpen, setIsModalOpen, createProject, type }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState(null);

    const titleRef = useRef();

    const closeModal = () => {
        setTitle("");
        setDescription("");
        setError(null);
        setIsModalOpen(false);
    };

    const ref = useOnKeyPressed((e) => closeModal(), ["Escape"]);

    const modalValidation = async () => {
        setError(null);

        if (title.length === 0) {
            setError("Project must have a title");
            titleRef.current.focus();
        } else {
            setIsModalOpen(false);
            createProject(title, description);
        }
    };

    return (
        <Modal ref={ref} isOpen={isOpen}>
            <Card variant="form" className="flex flex-col items-start gap-4 pb-6">
                <p className="text-2xl font-semibold">
                    New Project
                </p>
                <UIInput ref={titleRef} title="Title" type="text" placeholder="Title" onChange={setTitle} error={error} autoFocus />
                <div className="flex flex-col gap-2 w-full">
                    <p>Description</p>
                    <textarea onInput={extendTextBox} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="border border-slate-300 rounded-lg w-full p-2 resize-none outline-none focus:border-violet-400"></textarea>
                </div>
                <div className="flex flex-row gap-16 self-center">
                    <button onClick={closeModal} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Cancel
                    </button>
                    <button onClick={modalValidation} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none transition-colors duration-200">
                        Create
                    </button>
                </div>
            </Card>
        </Modal>
    );
}