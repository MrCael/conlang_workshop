import React from "react";

/* External Functions */
import { useEffect, useState, useCallback } from "react";
import { useImmer } from "use-immer";

/* External Components */
import { Plus, ArrowRight, ListFilter, ChevronDown, Check } from "lucide-react";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";
import { getProjectsApi, createProjectApi } from "../../functions/endpoints";

/* Internal Components */
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";
import { ProjectList } from "../ui/projectList";
import { CreateProjectModal } from "../ui/modals/createProjectModal";
import { ProjectFilterModal } from "../ui/modals/projectFilterModal";

export function Projects() {
    const [listData, setListData] = useImmer({ projects: [], labels: { singular: null, plural: null, child: { singular: null, plural: null } } });
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [filterModalOpen, setFilterModalOpen] = useState(false);
    const [filters, setFilters] = useState({ typeId: 1, deleted: false, visibility: 1 });

    const getProjects = useCallback(async () => {
        const result = await getProjectsApi(filters);

        if (result.status === 200) setListData(result.data);
        else console.log("Error fetching projects:", result.data.error);
    }, [filters]);

    const refreshProjects = useCallback((callback) => {
        setListData((draft) => {
            draft.projects = callback(draft.projects);
        });
    }, []);

    const createProject = useCallback(async (typeId, parentId, title, description, visibility) => {
        const result = await createProjectApi(typeId, parentId, title, description, visibility);

        if (result.status === 201) refreshProjects((projects) => [result.data.project, ...projects]); /* This will need to be updated to account for projects not aligning with current filters */
        else console.log("Error creating project:", result.data.error);
    }, [refreshProjects]);

    setAllowScroll(true);

    useEffect(() => {
        getProjects();
    }, [filters, getProjects]);

    return (
        <div className="flex flex-col flex-1 gap-2 min-h-0">
            <CreateProjectModal isOpen={createModalOpen} setIsModalOpen={setCreateModalOpen} createProject={createProject} filterTypeId={filters.typeId} />
            <ProjectFilterModal isOpen={filterModalOpen} filters={filters} setFilters={setFilters} setIsModalOpen={setFilterModalOpen} />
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
                    <div className="flex-1 flex flex-row justify-between items-center">
                        <button onClick={() => setFilterModalOpen(true)} className="inline-flex rounded-full bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 w-fit h-fit p-2 outline-none cursor-pointer transition-colors duration-200">
                            <ListFilter size={20} />
                        </button>
                        {listData.projects.length !== 0 && <button onClick={() => setCreateModalOpen(true)} className="flex flex-row bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 items-center pl-3 pr-4.5 py-2 gap-1 cursor-pointer outline-none transition-colors duration-200">
                            <Plus /> Create
                        </button>}
                    </div>
                </div>
                <ProjectList projects={listData.projects} labels={listData.labels} refresh={refreshProjects} createProject={() => setCreateModalOpen(true)} />
            </div>
        </div>
    );
}