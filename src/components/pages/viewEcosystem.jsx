import React from "react";

/* External Functions */
import { useEffect, useCallback, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useImmer } from "use-immer";

/* External Components */
import { Plus } from "lucide-react";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";
import { getProjectApi, updateProjectApi, createProjectApi, duplicateProjectApi, deleteProjectApi, getProjectsApi, restoreProjectApi } from "../../functions/endpoints";

/* Internal Components */
import { Title as EditableTitle } from "../ui/editable/title";
import { Field as EditableField } from "../ui/editable/field";
import { ProjectList } from "../ui/projectList";
import { CreateProjectModal } from "../ui/modals/createProjectModal";

export function ViewEcosystem() {
    const { ecosystemId } = useParams();

    const [ecosystem, setEcosystem] = useImmer(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const navigate = useNavigate();

    const setEcosystemTitle = useCallback(async (title) => {
        if (title !== ecosystem?.title) {
            setEcosystem((draft) => {
                draft.title = title;
            });

            await updateProjectApi("ecosystem", ecosystemId, { title });
        }
    }, [ecosystemId, ecosystem?.title]);

    const setEcosystemDescription = useCallback(async (description) => {
        if (description !== ecosystem?.description) {
            setEcosystem((draft) => {
                draft.description = description;
            });

            await updateProjectApi("ecosystem", ecosystemId, { description });
        }
    }, [ecosystemId, ecosystem?.description]);

    const getEcosystem = useCallback(async () => {
        const result = await getProjectApi("ecosystem", ecosystemId);
        const data = result.data;

        if (result.status === 200) setEcosystem(data.ecosystem);
        else console.log("Error fetching ecosystem:", data.error);
    }, [ecosystemId]);

    /* Deleted is hard coded to false becuase this function should never be run on a deleted ecosystem */
    const getSubProjects = useCallback(async () => {
        const result = await getProjectsApi({ type: "language", ecosystemId, parentId: 0, deleted: false, visibility: "all" });
        const data = result.data;

        if (result.status === 200) setEcosystem((draft) => {
            draft.children = data.projects;
        });
        else console.log("Error fetching sub projects:", data.error);
    }, [ecosystemId]);

    const createSubProject = useCallback(async (projectData) => {
        const result = await createProjectApi(projectData);

        if (result.status === 201) getSubProjects();
        else console.log("Error creating child:", result.data.error);
    }, [ecosystemId, ecosystem?.typeId]);

    const deleteEcosystem = useCallback(async () => {
        await deleteProjectApi("ecosystem", ecosystemId);
        navigate("/projects");
    }, [navigate, ecosystemId]);

    const restoreEcosystem = useCallback(async () => {
        await restoreProjectApi("ecosystem", ecosystemId);
        await getEcosystem();
    }, [ecosystemId, getEcosystem]);

    const options = [
        {
            label: "Duplicate",
            onClick: useCallback(async () => {
                const result = await duplicateProjectApi("ecosystem", ecosystemId);
                navigate(`/projects/ecosystems/${result.data.project.id}`);
            }, [navigate, ecosystemId])
        },
        {
            label: "Share",
            onClick: useCallback(() => {}, [])
        },
    ];

    setAllowScroll(true);

    useEffect(() => {
        getEcosystem();
    }, [ecosystemId]);

    if (ecosystem) {
        return (
            <div className="flex-1 flex flex-col gap-2">
                <div className="flex flex-row justify-between">
                    <div className="flex flex-col">
                        <EditableTitle title={ecosystem.title} setTitle={setEcosystemTitle} deleted={ecosystem.deleted} className="text-4xl rounded-4xl pl-5 pr-4 pb-3 pt-2" />
                        <p className="text-lg font-semibold pl-6">
                            Ecosystem
                        </p>
                    </div>
                    <div className="flex flex-row items-center gap-2">
                        {options.map((option, index) => (
                            <button key={index} onClick={option.onClick} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 text-md px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                                {option.label}
                            </button>
                        ))}
                        {ecosystem.deleted ? (
                            <button onClick={restoreEcosystem} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 text-md px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Restore
                            </button>
                        ) : (
                            <button onClick={deleteEcosystem} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 text-md px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Delete
                            </button>
                        )}
                    </div>
                </div>
                <div className="flex-1 flex flex-col gap-2 rounded-4xl border border-violet-300 bg-violet-300 p-2 pr-3 overflow-y-scroll">
                    <EditableField title="Description" text={ecosystem.description} setText={setEcosystemDescription} deleted={ecosystem.deleted} />
                    <CreateProjectModal createProject={createSubProject} filterType={"language"} filterStructure={`${ecosystem.id}:`} disableTypeSelect disableStructureSelect>
                        {(openModal) => (
                            <div className="flex flex-col gap-2">
                                <div className="flex fles-row justify-between items-center">
                                    <h2 className="font-semibold text-2xl ml-6">
                                        Root Languages
                                    </h2>
                                    {ecosystem.children.length !== 0 && !ecosystem.deleted && (
                                        <button onClick={openModal} className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2 outline-none transition-colors duration-200">
                                            <Plus /> <p>Create</p>
                                        </button>
                                    )}
                                </div>
                                <ProjectList projects={ecosystem.children} labels={{ singular: "Language", plural: "Languages" }} refresh={getSubProjects} createProject={openModal} parentName={ecosystem.title} />
                            </div>
                        )}
                    </CreateProjectModal>
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Goals
                            </h2>
                            {!ecosystem.deleted && (
                                <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2 outline-none transition-colors duration-200">
                                    <Plus /> <p>Create</p>
                                </button>
                            )}
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <div className="flex flex-col self-center text-center leading-6">
                                    <p>You don't have any goals for {ecosystem.title} yet.</p>
                                    <p>Create one now!</p>
                                </div>
                                <button className="flex flex-row self-center gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 focus:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center outline-none transition-colors duration-200">
                                    <Plus /> Create Goal
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Activity
                            </h2>
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <p className="text-center self-center">There is no activity for {ecosystem.title} yet.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}