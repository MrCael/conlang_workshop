import React from "react";

/* External Functions */
import { useRef, useEffect, useCallback, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useImmer } from "use-immer";

/* External Components */
import { Plus } from "lucide-react";

/* Internal Components */
import { Title as EditableTitle } from "../ui/editable/title";
import { Field as EditableField } from "../ui/editable/field";
import { ProjectList } from "../ui/projectList";

/* Internal Functions */
import { setPositionToParentTop, getProjectTypeLabels } from "../../functions/utils";
import { getProject as getProjectApi, updateProject, createSubProject as createSubProjectApi, duplicateProject as duplicateProjectApi, deleteProject as deleteProjectApi } from "../../functions/endpoints";

export function ViewProject() {
    const { project_id } = useParams();

    const [project, setProject] = useImmer(null);

    const scrollRef = useRef();
    const titleRef = useRef();

    const navigate = useNavigate();

    const setProjectTitle = useCallback(async (title) => {
        setProject(draft => {
            draft.title = title;
        });

        await updateProject(project_id, { title });
    }, [project_id]);

    const setProjectDescription = useCallback(async (description) => {
        setProject(draft => {
            draft.description = description;
        });

        await updateProject(project_id, { description });
    }, [project_id]);

    const getProject = useCallback(async () => {
        const result = await getProjectApi(project_id);

        if (result.status === 200) setProject(result.data.project);
        else console.log("Error fetching project:", result.data.error);
    }, [project_id]);

    const refreshSubProjects = useCallback((callback) => {
        setProject(draft => {
            draft.sub_projects = callback(draft.sub_projects);
        });
    }, []);

    const createSubProject = useCallback(async () => {
        const result = await createSubProjectApi(project_id, project?.type);

        if (result.status === 201) navigate(`/projects/${result.data.project.id}`);
        else console.log("Error creating sub project:", result.data.error);
    }, [navigate, project_id, project?.type]);

    const duplicateProject = useCallback(async () => {
        const result = await duplicateProjectApi(project_id);

        navigate(`/projects/${result.data.project.id}`);
    }, [navigate, project_id]);

    const shareProject = useCallback(() => {}, []);

    const deleteProject = useCallback(async () => {
        await deleteProjectApi(project_id);

        navigate(`/dashboard`); /* This will need to be updated. Send user to last page in nav history */
    }, [navigate, project_id]);

    useEffect(() => {
        getProject();
    }, [project_id]);

    if (project) {
        return (
            <div className="flex-1 flex flex-col gap-2">
                <div className="flex flex-row justify-between">
                    <EditableTitle title={project.title} setTitle={setProjectTitle} className="text-4xl rounded-4xl pl-6 pr-7 pt-2 pb-3" />
                    <div className="flex flex-row items-center gap-2">
                        <button onClick={duplicateProject} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-4xl text-slate-50 text-lg px-3 py-1 cursor-pointer">
                            Duplicate
                        </button>
                        <button onClick={shareProject} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-4xl text-slate-50 text-lg px-3 py-1 cursor-pointer">
                            Share
                        </button>
                        <button onClick={deleteProject} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-4xl text-slate-50 text-lg px-3 py-1 cursor-pointer">
                            Delete
                        </button>
                    </div>
                </div>
                <div ref={scrollRef} className="flex-1 flex flex-col gap-2 rounded-4xl bg-violet-300 p-2 pr-3 overflow-y-scroll">
                    <EditableField title="Description" text={project.description} setText={setProjectDescription} parentRef={scrollRef} />
                    {project.child_list_label && <div ref={titleRef} className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6" onClick={() => setPositionToParentTop(scrollRef, titleRef)}>
                                <a className="cursor-pointer">
                                    {project.child_list_label}
                                </a>
                            </h2>
                            {project.sub_projects.length !== 0 && <button onClick={createSubProject} className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                                <Plus /> <p>Create</p>
                            </button>}
                        </div>
                        <ProjectList projects={project.sub_projects} labels={getProjectTypeLabels(project.child_type_id)} refresh={refreshSubProjects} createProject={createSubProject} parent_name={project.title} />
                    </div>}
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Goals
                            </h2>
                            <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                                <Plus /> <p>Create</p>
                            </button>
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <div className="flex flex-col self-center text-center leading-6">
                                    <p>You don't have any goals for {project.title} yet.</p>
                                    <p>Create one now!</p>
                                </div>
                                <button className="flex flex-row self-center gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 focus:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center">
                                    <Plus /> Create Goal
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Notes
                            </h2>
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <p className="text-center self-center">You currently have no notes on {project.title}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Comments
                            </h2>
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <p className="text-center self-center">You currently have no comments on {project.title}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}