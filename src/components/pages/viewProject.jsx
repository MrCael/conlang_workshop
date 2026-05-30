import React from "react";

/* External Functions */
import { useEffect, useCallback, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useImmer } from "use-immer";

/* External Components */
import { Plus, ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { Link } from "react-router-dom";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";
import { getProjectApi, newGetProjectApi, updateProjectApi, createProjectApi, duplicateProjectApi, deleteProjectApi, getProjectsApi } from "../../functions/endpoints";

/* Internal Components */
import { Title as EditableTitle } from "../ui/editable/title";
import { Field as EditableField } from "../ui/editable/field";
import { ProjectList } from "../ui/projectList";
import { CreateProjectModal } from "../ui/modals/createProjectModal";

export function ViewProject() {
    const { projectType, projectId } = useParams();

    const [project, setProject] = useImmer(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const navigate = useNavigate();

    const setProjectTitle = useCallback(async (title) => {
        if (title !== project.title) {
            setProject((draft) => {
                draft.title = title;
            });

            await updateProjectApi(projectId, { title });
        }
    }, [projectId, project]);

    const setProjectDescription = useCallback(async (description) => {
        if (description !== project.description) {
            setProject((draft) => {
                draft.description = description;
            });

            await updateProjectApi(projectId, { description });
        }
    }, [projectId, project]);

    const getProject = useCallback(async () => {
        const result = await newGetProjectApi(projectId, projectType);

        if (result.status === 200) setProject(result.data.project);
        else console.log("Error fetching project:", result.data.error);
    }, [projectId]);

    const getSubProjects = useCallback(async () => {
        const result = await getProjectsApi({ typeId: project?.typeId + 1, parentId: projectId, deleted: false, visibility: 5 });

        if (result.status === 200) setProject((draft) => {
            draft.subProjects = result.data.projects;
        });
        else console.log("Error fetching sub projects:", result.data.error);
    }, [projectId, project?.typeId]);

    const createSubProject = useCallback(async (projectData) => {
        const result = await createProjectApi(projectData);

        if (result.status === 201) getSubProjects();
        else console.log("Error creating sub project:", result.data.error);
    }, [projectId, project?.typeId]);

    const options = [
        {
            label: "Duplicate",
            onClick: useCallback(async () => {
                const result = await duplicateProjectApi(projectId);

                navigate(`/projects/${result.data.project.id}`);
            }, [navigate, projectId])
        },
        {
            label: "Share",
            onClick: useCallback(() => {}, [])
        },
        {
            label: "Delete",
            onClick: useCallback(async () => {
                await deleteProjectApi(projectId);

                if (project?.parentId !== null) navigate(`/projects/${project?.parentId}`);
                else navigate("/projects");
            }, [navigate, projectId, project?.parentId])
        }
    ];

    setAllowScroll(true);

    useEffect(() => {
        getProject();
    }, [projectId]);

    if (project) {
        return (
            <div className="flex-1 flex flex-col gap-2">
                <CreateProjectModal isOpen={isModalOpen} setIsOpen={setIsModalOpen} createProject={createSubProject} filterTypeId={project?.typeId + 1} filterParentId={project.id} disableTypeSelect disableParentSelect />
                <div className="flex flex-row justify-between">
                    <div className="flex flex-col">
                        {project.path.length > 0 && (
                            <div className="flex flex-row items-center gap-1 pl-6 my-2">
                                {project.path.map((parent, index) => (
                                    <Fragment key={index}>
                                        <Link to={`/projects/${parent.id}`} className="hover:text-violet-400 focus:text-violet-400 hover:underline focus:underline cursor-pointer transition-colors duration-200">
                                            {parent.title}
                                        </Link>
                                        <ChevronRight size={20} />
                                    </Fragment>
                                ))}
                                <p className="font-semibold text-violet-400">
                                    {project.title}
                                </p>
                            </div>
                        )}
                        <EditableTitle title={project.title} setTitle={setProjectTitle} className="text-4xl rounded-4xl pl-5 pr-4 pb-3 pt-2" />
                        <p className="text-lg font-semibold pl-6">
                            {project?.labels.singular}
                        </p>
                    </div>
                    <div className="flex flex-row items-center gap-2">
                        {options.map((option, index) => (
                            <button key={index} onClick={option.onClick} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-4xl text-slate-50 text-md px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex-1 flex flex-col gap-2 rounded-4xl border border-violet-300 bg-violet-300 p-2 pr-3 overflow-y-scroll">
                    <EditableField title="Description" text={project.description} setText={setProjectDescription} />
                    {project.labels.child.plural && (
                        <div className="flex flex-col gap-2">
                            <div className="flex fles-row justify-between items-center">
                                <h2 className="font-semibold text-2xl ml-6">
                                    {project.labels.child.plural}
                                </h2>
                                {project.subProjects.length !== 0 && (
                                    <button onClick={() => setIsModalOpen(true)} className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2 outline-none transition-colors duration-200">
                                        <Plus /> <p>Create</p>
                                    </button>
                                )}
                            </div>
                            <ProjectList projects={project.subProjects} labels={project.labels.child} refresh={getSubProjects} createProject={() => setIsModalOpen(true)} parentName={project.title} />
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Goals
                            </h2>
                            <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2 outline-none transition-colors duration-200">
                                <Plus /> <p>Create</p>
                            </button>
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <div className="flex flex-col self-center text-center leading-6">
                                    <p>You don't have any goals for {project.title} yet.</p>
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
                                <p className="text-center self-center">There is no activity for {project.title} yet.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}