import React from "react";

/* External Functions */
import { useState, useRef, useEffect } from "react";

/* Internal Functions */
import { useOnKeyPressed } from "../../../functions/hooks";
import { extendTextBox, getProjectTypes } from "../../../functions/utils";

/* Internal Components */
import { Modal } from "./modal";
import { Card } from "../card";
import { Input as UIInput } from "../input/formInput";
import { Select } from "../input/select";
import { Error } from "../error";

export function CreateProjectModal({ isOpen, setIsModalOpen, createProject, filterTypeId }) {
    const [typeId, setTypeId] = useState(filterTypeId != 5 ? filterTypeId : undefined);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [titleError, setTitleError] = useState(null);
    const [typeError, setTypeError] = useState(null);

    const titleRef = useRef();
    const typeRef = useRef();

    const closeModal = () => {
        setTitle("");
        setDescription("");
        setTitleError(null);
        setTypeError(null);
        setIsModalOpen(false);
    };

    const ref = useOnKeyPressed((e) => closeModal(), ["Escape"]);

    const modalValidation = async () => {
        let valid = true;
        let invalidInputs = [];

        setTitleError(null);
        setTypeError(null);

        if (typeId === undefined) {
            setTypeError("Project must have a type");
            valid = false;
            invalidInputs.push(typeRef);
        }

        if (title.length === 0) {
            setTitleError("Project must have a title");
            valid = false;
            invalidInputs.push(titleRef);
        }

        if (valid) {
            setIsModalOpen(false);
            createProject(title, description);
        } else invalidInputs[0].current.focus();
    };

    useEffect(() => {
        setTypeId(filterTypeId != 5 ? filterTypeId : undefined);
    }, [filterTypeId]);

    return (
        <Modal ref={ref} isOpen={isOpen}>
            <Card variant="form" className="flex flex-col items-start gap-4 pb-6">
                <p className="text-2xl font-semibold">
                    New Project
                </p>
                <div className="flex flex-col gap-2 w-full">
                    <p>
                        Project Type
                    </p>
                    <Select ref={typeRef} value={typeId} setValue={setTypeId} title="Type" options={getProjectTypes()} placeholder="Select a type" autoFocus={typeId === undefined} />
                    <Error message={typeError} />
                </div>
                <UIInput ref={titleRef} title="Title" type="text" placeholder="Title" onChange={setTitle} error={titleError} autoFocus={typeId !== undefined} />
                <div className="flex flex-col gap-2 w-full">
                    <p>Description</p>
                    <textarea onInput={extendTextBox} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="border border-slate-300 rounded-2xl w-full p-2 resize-none outline-none focus:border-violet-400"></textarea>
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