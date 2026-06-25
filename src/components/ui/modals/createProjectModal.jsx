import React from "react";

/* External Functions */
import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";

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

export const CreateProjectModal = forwardRef(({ isOpen, setIsOpen, createProject, filterType, filterStructure = "", disableTypeSelect = false, disableStructureSelect = false }, ref) => {
    const [type, setType] = useState(filterType !== "all" ? filterType : "");
    const [structure, setStructure] = useState(filterStructure);
    const [structureOptions, setStructureOptions] = useState({});
    const [visibility, setVisibility] = useState("private");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const [typeError, setTypeError] = useState(null);
    const [structureError, setStructureError] = useState(null);
    const [titleError, setTitleError] = useState(null);

    const typeRef = useRef();
    const structureRef = useRef();
    const titleRef = useRef();
    const descriptionRef = useRef();

    const closeModal = () => {
        setType(filterType !== "all" ? filterType : "");
        setStructure(filterStructure);
        setVisibility("private");
        setTitle("");
        setDescription("");

        setTitleError(null);
        setStructureError(null);
        setTypeError(null);
        setIsOpen(false);
    };

    const modalRef = useOnKeyPressed((e) => {
        closeModal();
    }, ["Escape"]);

    const modalValidation = async () => {
        const invalidInputs = [];
        let valid = true;

        setTypeError(null);
        setStructureError(null);
        setTitleError(null);

        if (type === "") {
            setTypeError("Project must have a type");
            valid = false;
            invalidInputs.push(typeRef);
        }

        if (type !== "ecosystem" && structure === "") {
            setStructureError("Project must be a descendant of another");
            valid = false;
            invalidInputs.push(structureRef);
        }

        if (title.length === 0 || !/\S/.test(title)) {
            setTitleError("Project must have a title");
            valid = false;
            invalidInputs.push(titleRef);
            titleRef.current.value = "";
        }

        if (!/\S/.test(description)) descriptionRef.current.value = "";

        if (valid) {
            createProject({ type, structure, title: title.trim(), description: description.trim(), visibility });
            closeModal();
            getProjectsForSelect();
        } else invalidInputs[0].current.focus();
    };

    const getProjectsForSelect = useCallback(async () => {
        const result = await getLinguisticNodesForDropdownApi(type);
        const data = result.data;

        if (result.status !== 200) {
            console.log(`Error fetching projects for dropdown: ${data.error}`);
            setStructureOptions({});
        } else setStructureOptions(data.groups);
    }, [type]);

    useImperativeHandle(ref, () => ({ refreshParentSelect: getProjectsForSelect }));

    useEffect(() => {
        setType(filterType !== "all" ? filterType : "");
    }, [filterType]);

    useEffect(() => {
        getProjectsForSelect();
    }, [getProjectsForSelect]);

    return (
        <Modal ref={modalRef} isOpen={isOpen}>
            <Card variant="form" className="flex flex-col items-start gap-4 pb-6">
                <p className="text-2xl font-semibold">
                    New Project
                </p>
                <div className="flex flex-col gap-2 w-full">
                    <p>
                        Project Type
                    </p>
                    <Select ref={typeRef} value={type} setValue={setType} options={getProjectTypes()} placeholder="Select a type" autoFocus={!type} manualDisabled={disableTypeSelect} />
                    <Error message={typeError} />
                </div>
                {type !== "ecosystem" && type !== "" && (
                    <div className="flex flex-col gap-2 w-full">
                        <p>
                            Descendant Of
                        </p>
                        <GroupSelect ref={structureRef} value={structure} setValue={setStructure} groups={structureOptions} placeholder="Select a parent" manualDisabled={disableStructureSelect} />
                        <Error message={structureError} />
                    </div>
                )}
                <div className="flex flex-col gap-2 w-full">
                    <p>
                        Visibility
                    </p>
                    <Select value={visibility} setValue={setVisibility} options={getVisibilityTypes()} placeholder="Select visibility" />
                </div>
                <UIInput ref={titleRef} title="Title" type="text" placeholder="Title" onChange={setTitle} error={titleError} autoFocus={type} />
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
});