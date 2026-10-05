import React from "react";

/* External Functions */
import { useEffect, useCallback, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useImmer } from "use-immer";

/* External Components */
import { Plus, ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { Link } from "react-router-dom";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";
import { getProjectApi, updateProjectApi, createProjectApi, duplicateProjectApi, deleteProjectApi, getProjectsApi, restoreProjectApi } from "../../functions/endpoints";

/* Internal Components */
import { Title as EditableTitle } from "../ui/editable/title";
import { Field as EditableField } from "../ui/editable/field";
import { ProjectList } from "../ui/projectList";
import { CreateProjectModal } from "../ui/modals/createProjectModal";

export function ViewLinguisticNode() {
    const { nodeId } = useParams();

    const [node, setNode] = useImmer(null);
    const [filterType, setFilterType] = useState("language");

    const navigate = useNavigate();

    const setNodeTitle = useCallback(async (title) => {
        if (title !== node?.title) {
            setNode((draft) => {
                draft.title = title;
            });

            await updateProjectApi("linguisticNode", nodeId, { title });
        }
    }, [nodeId, node?.title]);

    const setNodeDescription = useCallback(async (description) => {
        if (description !== node?.description) {
            setNode((draft) => {
                draft.description = description;
            });

            await updateProjectApi("linguisticNode", nodeId, { description });
        }
    }, [nodeId, node?.description]);

    const getLinguisticNode = useCallback(async () => {
        const result = await getProjectApi("linguisticNode", nodeId);
        const data = result.data;

        if (result.status === 200) setNode(data.node);
        else console.log("Error fetching node:", data.error);
    }, [nodeId]);

    /* Deleted is hard coded to false becuase this function should never be run on a deleted node */
    const getDescendants = useCallback(async () => {
        const result = await getProjectsApi({ type: "language", ecosystemId: node?.ecosystemId, parentId: nodeId, deleted: false, visibility: "all" });
        const data = result.data;

        if (result.status === 200) setNode((draft) => {
            draft.descendants = data.projects;
        });
        else console.log("Error fetching descendants:", data.error);
    }, [nodeId, node?.ecosystemId]);

    /* Deleted is hard coded to false becuase this function should never be run on a deleted node */
    const getDialects = useCallback(async () => {
        const result = await getProjectsApi({ type: "dialect", ecosystemId: node?.ecosystemId, parentId: nodeId, deleted: false, visibility: "all" });
        const data = result.data;

        if (result.status === 200) setNode((draft) => {
            draft.dialects = data.projects;
        });
        else console.log("Error fetching descendants:", data.error);
    }, [nodeId, node?.ecosystemId]);

    const createSubProject = useCallback(async (projectData) => {
        const result = await createProjectApi(projectData);
        const data = result.data;
        const type = data.project.type;

        if (result.status === 201) {
            if (type === "language") getDescendants();
            else if (type === "dialect") getDialects();
        } else console.log("Error creating sub node:", data.error);
    }, [nodeId]);

    const deleteLinguisticNode = useCallback(async () => {
        await deleteProjectApi("linguisticNode", nodeId);
        navigate("/projects");
    }, [navigate, nodeId]);

    const restoreLinguisticNode = useCallback(async () => {
        await restoreProjectApi("linguisticNode", nodeId);
        await getLinguisticNode();
    }, [nodeId, getLinguisticNode]);

    const options = [
        {
            label: "Duplicate",
            onClick: useCallback(async () => {
                const result = await duplicateProjectApi("linguisticNode", nodeId);
                navigate(`/projects/linguistic-nodes/${result.data.project.id}`);
            }, [navigate, nodeId])
        },
        {
            label: "Share",
            onClick: useCallback(() => {}, [])
        }
    ];

    setAllowScroll(true);

    useEffect(() => {
        getLinguisticNode();
    }, [nodeId]);

    if (node) {
        return (
            <div className="flex-1 flex flex-col gap-2">
                <div className="flex flex-row justify-between">
                    <div className="flex flex-col">
                        {node.path.length > 0 && (
                            <div className="flex flex-row items-center gap-1 pl-6 my-2">
                                {node.path.map((parent, index) => (
                                    <Fragment key={index}>
                                        <Link to={`/projects/${parent.directory}/${parent.id}`} className="hover:text-violet-400 focus:text-violet-400 hover:underline focus:underline cursor-pointer transition-colors duration-200">
                                            {parent.title}
                                        </Link>
                                        <ChevronRight size={20} />
                                    </Fragment>
                                ))}
                                <p className="font-semibold text-violet-400">
                                    {node.title}
                                </p>
                            </div>
                        )}
                        <EditableTitle title={node.title} setTitle={setNodeTitle} deleted={node.deleted} className="text-4xl rounded-4xl pl-5 pr-4 pb-3 pt-2" />
                        <p className="text-lg font-semibold pl-6">
                            {node.label}
                        </p>
                    </div>
                    <div className="flex flex-row items-center gap-2">
                        {options.map((option, index) => (
                            <button key={index} onClick={option.onClick} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 text-md px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                                {option.label}
                            </button>
                        ))}
                        {node.deleted ? (
                            <button onClick={restoreLinguisticNode} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 text-md px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Restore
                            </button>
                        ) : (
                            <button onClick={deleteLinguisticNode} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 text-md px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                                Delete
                            </button>
                        )}
                    </div>
                </div>
                <div className="flex-1 flex flex-col gap-2 rounded-4xl border border-violet-300 bg-violet-300 p-2 pr-3 overflow-y-scroll">
                    <EditableField title="Description" text={node.description} setText={setNodeDescription} deleted={node.deleted} />
                    <CreateProjectModal createProject={createSubProject} filterType={filterType} filterStructure={`${node.ecosystemId}:${node.id}`} disableTypeSelect disableStructureSelect>
                        {(openModal) => {
                            const openCreateModal = (type) => {
                                setFilterType(type);
                                openModal();
                            };

                            return (
                                <>
                                    <div className="flex flex-col gap-2">
                                        <div className="flex fles-row justify-between items-center">
                                            <h2 className="font-semibold text-2xl ml-6">
                                                Descendant Languages
                                            </h2>
                                            {node.descendants.length !== 0 && !node.deleted && (
                                                <button onClick={() => openCreateModal("language")} className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2 outline-none transition-colors duration-200">
                                                    <Plus /> <p>Create</p>
                                                </button>
                                            )}
                                        </div>
                                        <ProjectList projects={node.descendants} labels={{ singular: "Language", plural: "Languages" }} refresh={getDescendants} createProject={() => openCreateModal("language")} parentName={node.title} />
                                    </div>
                                    {node.type !== "dialect" && <div className="flex flex-col gap-2">
                                        <div className="flex fles-row justify-between items-center">
                                            <h2 className="font-semibold text-2xl ml-6">
                                                Dialects
                                            </h2>
                                            {node.dialects.length !== 0 && !node.deleted && (
                                                <button onClick={() => openCreateModal("dialect")} className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2 outline-none transition-colors duration-200">
                                                    <Plus /> <p>Create</p>
                                                </button>
                                            )}
                                        </div>
                                        <ProjectList projects={node.dialects} labels={{ singular: "Dialect", plural: "Dialects" }} refresh={getDialects} createProject={() => openCreateModal("dialect")} parentName={node.title} />
                                    </div>}
                                </>
                            );
                        }}
                        </CreateProjectModal>
                    <div className="flex flex-col gap-2">
                        <div className="flex fles-row justify-between items-center">
                            <h2 className="font-semibold text-2xl ml-6">
                                Goals
                            </h2>
                            {!node.deleted && (
                                <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 focus:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2 outline-none transition-colors duration-200">
                                    <Plus /> <p>Create</p>
                                </button>
                            )}
                        </div>
                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                                <div className="flex flex-col self-center text-center leading-6">
                                    <p>You don't have any goals for {node.title} yet.</p>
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
                                <p className="text-center self-center">There is no activity for {node.title} yet.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}