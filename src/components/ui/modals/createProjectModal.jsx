import React from "react";

/* External Functions */
import { useState, useRef, useEffect, useCallback } from "react";

/* Internal Functions */
import { useOnKeyPressed } from "../../../functions/hooks";
import { extendTextBox, getProjectTypes, getVisibilityTypes } from "../../../functions/utils";
import { getLinguisticNodesForDropdownApi } from "../../../functions/endpoints";

/* Internal Components */
import { Modal } from "./modal";
import { Card } from "../card";
import { Input as UIInput } from "../input/formInput";
import { Select } from "../input/select";
import { Error } from "../error";
import { GroupSelect } from "../input/groupSelect";

export function CreateProjectModal({ isOpen, setIsOpen, createProject, filterTypeId, filterPlacement = "", disableTypeSelect = false, disableParentSelect = false }) {
    const [typeId, setTypeId] = useState(filterTypeId != 4 ? filterTypeId : "");
    const [placement, setPlacement] = useState(filterPlacement ?? "");
    const [parentOptions, setParentOptions] = useState({});
    const [visibility, setVisibility] = useState("1");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const [typeError, setTypeError] = useState(null);
    const [parentError, setParentError] = useState(null);
    const [titleError, setTitleError] = useState(null);

    const typeRef = useRef();
    const parentRef = useRef();
    const titleRef = useRef();
    const descriptionRef = useRef();

    const closeModal = () => {
        setTypeId(filterTypeId != 4 ? filterTypeId : "");
        setPlacement(filterPlacement ?? "");
        setVisibility("1");
        setTitle("");
        setDescription("");

        setTitleError(null);
        setParentError(null);
        setTypeError(null);
        setIsOpen(false);
    };

    const ref = useOnKeyPressed((e) => {
        closeModal();
    }, ["Escape"]);

    const modalValidation = async () => {
        let valid = true;
        let invalidInputs = [];

        setTypeError(null);
        setParentError(null);
        setTitleError(null);

        if (typeId === "") {
            setTypeError("Project must have a type");
            valid = false;
            invalidInputs.push(typeRef);
        }

        if (typeId > 1 && placement === "") {
            setParentError("Project must have a placement");
            valid = false;
            invalidInputs.push(parentRef);
        }

        if (title.length === 0 || !/\S/.test(title)) {
            setTitleError("Project must have a title");
            valid = false;
            invalidInputs.push(titleRef);
            titleRef.current.value = "";
        }

        if (!/\S/.test(description)) descriptionRef.current.value = "";

        if (valid) {
            createProject({ typeId, placement, title: title.trim(), description: description.trim(), visibility });
            closeModal();
            getProjectsForSelect();
        } else invalidInputs[0].current.focus();
    };

    const getProjectsForSelect = useCallback(async () => {
        const result = await getLinguisticNodesForDropdownApi();
        const data = result.data;

        if (result.status !== 200) {
            console.log(`Error fetching projects for dropdown: ${data.error}`);
            setParentOptions({});
        } else setParentOptions(data.groups);
    }, []);

    useEffect(() => {
        setTypeId(filterTypeId != 4 ? filterTypeId : "");
    }, [filterTypeId]);

    useEffect(() => {
        getProjectsForSelect();
    }, [getProjectsForSelect]);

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
                    <Select ref={typeRef} value={typeId} setValue={setTypeId} options={getProjectTypes()} placeholder="Select a type" autoFocus={!typeId} manualDisabled={disableTypeSelect} />
                    <Error message={typeError} />
                </div>
                {typeId != 1 && (
                    <div className="flex flex-col gap-2 w-full">
                        <p>
                            Descendant Of
                        </p>
                        <GroupSelect ref={parentRef} value={placement} setValue={setPlacement} groups={parentOptions} placeholder="Select a parent" manualDisabled={disableParentSelect} />
                        <Error message={parentError} />
                    </div>
                )}
                <div className="flex flex-col gap-2 w-full">
                    <p>
                        Visibility
                    </p>
                    <Select value={visibility} setValue={setVisibility} options={getVisibilityTypes()} placeholder="Select visibility"  />
                </div>
                <UIInput ref={titleRef} title="Title" type="text" placeholder="Title" onChange={setTitle} error={titleError} autoFocus={typeId} />
                <div className="flex flex-col gap-2 w-full">
                    <p>Description</p>
                    <textarea ref={descriptionRef} onInput={extendTextBox} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="border border-slate-300 rounded-2xl w-full p-2 resize-none outline-none focus:border-violet-400"></textarea>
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