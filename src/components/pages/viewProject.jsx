import React from "react";

/* External Functions */
import { useRef, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useImmer } from "use-immer";

/* External Components */
import { Plus } from "lucide-react";

/* Internal Components */
import { Title as EditableTitle } from "../ui/editable/title";
import { Field as EditableField } from "../ui/editable/field";

import { setPositionToParentTop } from "../../functions/utils";
import { getProject as getProjectApi, updateProject } from "../../functions/endpoints";

export function ViewProject() {
    const [project, setProject] = useImmer(null);
    const { project_id } = useParams();

    const scrollRef = useRef();
    const titleRef = useRef();

    const setProjectTitle = useCallback(async (title) => {
        setProject(draft => {
            draft.title = title;
        });

        await updateProject(project_id, { title });
    }, []);

    const setProjectDescription = useCallback(async (description) => {
        setProject(draft => {
            draft.description = description;
        });

        await updateProject(project_id, { description });
    }, []);

    const getProject = useCallback(async () => {
        const result = await getProjectApi(project_id);

        if (result.status === 200) setProject(result.data.project);
        else console.log("Error fetching project:", result.data.error);
    }, []);

    const getFamilies = useCallback(async () => {}, []);

    useEffect(() => {
        getProject();
    }, []);

    if (project) {
        return (
            <div className="flex-1 flex flex-col gap-2">
                <EditableTitle title={project.title} setTitle={setProjectTitle} className="text-4xl rounded-4xl pl-6 pr-7 pt-2 pb-3" />
                <div ref={scrollRef} className="flex-1 flex flex-col gap-2 rounded-4xl bg-violet-300 p-2 pr-4 overflow-y-scroll">
                    <EditableField title="Description" text={project.description} setText={setProjectDescription} parentRef={scrollRef} />
                    <div ref={titleRef} className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6" onClick={() => setPositionToParentTop(scrollRef, titleRef)}>
                                <a className="cursor-pointer">Families</a>
                            </h2>
                            <button onClick={() => setPositionToParentTop(scrollRef, titleRef)} className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                                <Plus /> <p>Create</p>
                            </button>
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <div className="flex flex-col self-center text-center leading-6">
                                    <p>You don't have any Families in {project.title} yet.</p>
                                    <p>Create one now!</p>
                                </div>
                                <button onClick={() => setPositionToParentTop(scrollRef, titleRef)} className="flex flex-row self-center gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center">
                                    <Plus /> Create Family
                                </button>
                            </div>
                            {/* <div className="flex-1 flex flex-col bg-slate-200 rounded-4xl px-3 py-4 gap-2 max-h-50 overflow-y-scroll">
                                <div className="flex flex-col bg-slate-50 rounded-4xl px-3 py-4">
                                    <p>Testing 1</p>
                                    <p>Testing 1</p>
                                    <p>Testing 1</p>
                                </div>
                                <div className="flex flex-col bg-slate-50 rounded-4xl px-3 py-4">
                                    <p>Testing 1</p>
                                    <p>Testing 1</p>
                                    <p>Testing 1</p>
                                </div>
                            </div> */}
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Goals
                            </h2>
                            <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                                <Plus /> <p>Create</p>
                            </button>
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <div className="flex flex-col self-center text-center leading-6">
                                    <p>You don't have any goals for {project.title} yet.</p>
                                    <p>Create one now!</p>
                                </div>
                                <button className="flex flex-row self-center gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center">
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