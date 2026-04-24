import React from "react";

/* External Functions */
import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";

/* External Components */
import { Plus, ArrowRight } from "lucide-react";

/* Internal Components */
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";
import { ProjectList } from "../ui/projectList";
import { Modal } from "../ui/modal";
import { Card } from "../ui/card";
import { Input as UIInput } from "../ui/input/formInput";

/* Internal Functions */
import { setAllowScroll, getProjectTypeLabels } from "../../functions/utils";
import { getProjectsOfType, createProject as createProjectApi } from "../../functions/endpoints";
import { useOnKeyPressed } from "../../functions/hooks";

export function ListProjects({ type_id }) {
    const [projects, setProjects] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [newProjectTitle, setNewProjectTitle] = useState("");
    const [newProjectDescription, setNewProjectDescription] = useState("");
    const [modalError, setModalError] = useState(null);

    const newTitleRef = useRef();
    const newDescriptionRef = useRef();
    const modalRef = useOnKeyPressed(() => setModalOpen(false), ["Escape"], modalOpen);
    const labels = getProjectTypeLabels(type_id);

    const navigate = useNavigate();

    const getProjects = useCallback(async () => {
        const projects = await getProjectsOfType(type_id);

        if (projects.status === 200) setProjects(projects.data.projects);
        else console.log("Error fetching projects:", projects.data.error);
    }, []);

    const refreshProjects = useCallback((callback) => {
        setProjects(prev => callback(prev));
    }, []);

    const createProject = useCallback(async (title, description) => {
        const result = await createProjectApi(type_id, title, description);

        if (result.status === 201) navigate(`/projects/${result.data.project.id}`);
        else console.log("Error creating project:", result.data.error);
    }, []);

    const modalValidation = async () => {
        setError(null);

        if (newProjectTitle.length === 0) {
            setModalError("Project must have a title");
            newTitleRef.current.focus();
        } else {
            setModalOpen(false);
            createProject(newProjectTitle, newProjectDescription);
        }
    };

    setAllowScroll(true);

    useEffect(() => {
        getProjects();
    }, []);

    return (
        <div className="flex flex-col flex-1 gap-2 min-h-0">
            <Modal ref={modalRef} isOpen={modalOpen}>
                <Card variant="form" className="flex flex-col items-start gap-4 pb-6">
                    <UIInput ref={newTitleRef} title="Title" type="text" placeholder="Title" onChange={setNewProjectTitle} error={modalError} />
                    <div className="flex flex-col gap-2 w-full">
                        <p>Description</p>
                        <textarea onChange={(e) => setNewProjectDescription(e.target.value)} placeholder="Description" className="border border-slate-300 rounded-lg w-full p-2 resize-none outline-none focus:border-violet-400"></textarea>
                    </div>
                    <div className="flex flex-row gap-16 self-center">
                        <button className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 text-lg rounded-full px-4 py-2 outline-none" onClick={() => setModalOpen(false)}>
                            Cancel
                        </button>
                        <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 text-lg rounded-full px-4 py-2 outline-none" onClick={modalValidation}>
                            Create
                        </button>
                    </div>
                </Card>
            </Modal>
            {/* The following element is never displayed. I want to think it over, but I don't want to remove it yet. */}
            {false && <div className="flex flex-row justify-between px-8 py-6 tracking-wide bg-violet-200 rounded-4xl">
                <div className="flex flex-col text-start items-start">
                    <h1 className="font-bold text-2xl mb-3">
                        Continue Editing <UILink to="#" variant="inline" className="text-violet-400">Taqva-miir</UILink>
                    </h1>
                    <p className="flex flex-row text-slate-500 gap-2">
                        Last worked on: <span className="flex flex-row items-center text-slate-800 gap-2">Grammar <ArrowRight size={20} /> Verb Agreement</span>
                    </p>
                    <p className="text-slate-500">
                        Today
                    </p>
                </div>
                <div className="flex items-center">
                    <Button variant="solid" size="md" className="">Resume Editing</Button>
                </div>
            </div>}
            <div className="flex-1 flex flex-col min-h-0">
                <div className="flex flex-row m-2 mb-5 justify-between">
                    <h1 className="font-bold text-4xl pl-4">
                        Your {labels.plural}
                    </h1>
                    {projects.length !== 0 && <button onClick={() => setModalOpen(true)} className="flex flex-row bg-violet-400 hover:bg-violet-500 rounded-full text-slate-50 items-center pl-3 pr-4.5 py-2 gap-1 cursor-pointer">
                        <Plus /> Create
                    </button>}
                </div>
                <ProjectList projects={projects} labels={labels} refresh={refreshProjects} createProject={() => setModalOpen(true)} />
            </div>
        </div>
    );
}