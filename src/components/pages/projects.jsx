import React from "react";

/* External Functions */
import { useEffect, useState, useCallback } from "react";
import { useImmer } from "use-immer";
import { useSearchParams } from "react-router-dom";

/* External Components */
import { Plus, ArrowRight, ListFilter } from "lucide-react";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";
import { getProjectsApi, createProjectApi } from "../../functions/endpoints";

/* Internal Components */
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";
import { ProjectList } from "../ui/projectList";
import { CreateProjectModal } from "../ui/modals/createProjectModal";
import { Modal } from "../ui/modals/modal";
import { Card } from "../ui/card";

export function Projects() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [listData, setListData] = useImmer({ projects: [], labels: { singular: null, plural: null, child: { singular: null, plural: null } } });
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [filterModalOpen, setFilterModalOpen] = useState(false);

    const typeId = searchParams.get("typeId");

    if (typeId < 1 || typeId > 4) {
        setSearchParams({ typeId: 1 });
    }

    const getProjects = useCallback(async () => {
        const result = await getProjectsApi(typeId);

        if (result.status === 200) setListData(result.data);
        else console.log("Error fetching projects:", result.data.error);
    }, [typeId]);

    const refreshProjects = useCallback((callback) => {
        setListData(draft => {
            draft.projects = callback(draft.projects);
        });
    }, []);

    const createProject = useCallback(async (title, description) => {
        const result = await createProjectApi(typeId, title, description);

        if (result.status === 201) refreshProjects(projects => [result.data.project, ...projects]);
        else console.log("Error creating project:", result.data.error);
    }, [typeId]);

    setAllowScroll(true);

    useEffect(() => {
        getProjects();
    }, [typeId]);

    return (
        <div className="flex flex-col flex-1 gap-2 min-h-0">
            <CreateProjectModal isModalOpen={createModalOpen} setIsModalOpen={setCreateModalOpen} createProject={createProject} type={listData.labels.singular} />
            <Modal isOpen={filterModalOpen}>
                <Card variant="form" className="flex flex-col items-start gap-4">
                    <p className="font-bold">
                        Filters
                    </p>
                    <p>
                        Project Type
                    </p>
                    <p>
                        Ancestor Of?
                    </p>
                    <p>
                        Child Of?
                    </p>
                    <p>
                        Last Edited Date
                    </p>
                    <p>
                        Owner
                    </p>
                    <p>
                        Deleted
                    </p>
                    <p>
                        Visibility
                    </p>
                    <p>
                        Shared
                    </p>
                    <p className="font-bold">
                        Order By
                    </p>
                    <p>
                        Last Edited Date
                    </p>
                    <p>
                        Last Edited User
                    </p>
                    <p>
                        Status?
                    </p>
                    <p>
                        Visibility
                    </p>
                    <div className="flex flex-row gap-4">
                        <button onClick={() => setFilterModalOpen(false)} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 rounded-full px-4 py-2 cursor-pointer">
                            Cancel
                        </button>
                        <button onClick={() => setFilterModalOpen(false)} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 rounded-full px-4 py-2 cursor-pointer">
                            Apply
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
                <div className="flex flex-row m-2 mb-5 gap-3">
                    <h1 className="font-bold text-4xl pl-4">
                        Your Projects
                    </h1>
                    {listData.projects.length !== 0 && <div className="flex-1 flex flex-row justify-between items-center">
                        <button onClick={() => setFilterModalOpen(true)} className="inline-flex rounded-full bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 w-fit h-fit p-2 outline-none cursoe-pointer">
                            <ListFilter size={20} />
                        </button>
                        <button onClick={() => setCreateModalOpen(true)} className="flex flex-row bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 items-center pl-3 pr-4.5 py-2 gap-1 cursor-pointer outline-none">
                            <Plus /> Create
                        </button>
                    </div>}
                </div>
                <ProjectList projects={listData.projects} labels={listData.labels} refresh={refreshProjects} createProject={() => setCreateModalOpen(true)} />
            </div>
        </div>
    );
}