import React from "react";

/* External Functions */
import { useEffect, useState, useCallback, useRef } from "react";

/* External Components */
import { Plus, ArrowRight, ListFilter } from "lucide-react";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";
import { createProjectApi, getProjectsApi, getProjectFiltersApi, updateProjectFiltersApi } from "../../functions/endpoints";

/* Internal Components */
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";
import { ProjectList } from "../ui/projectList";
import { CreateProjectModal } from "../ui/modals/createProjectModal";
import { ProjectFilterModal } from "../ui/modals/projectFilterModal";

export function Projects() {
    const [filters, setFilters] = useState(null);
    const [projects, setProjects] = useState(null);

    const createProjectRef = useRef();

    const getProjects = useCallback(async (filters) => {
        const result = await getProjectsApi({ ...filters, getPath: true });
        const data = result.data;

        if (result.status === 200) {
            setProjects(data.projects);
            await createProjectRef.current?.refreshParentSelect();
        } else console.log("Error fetching projects:", data.error);
    }, [createProjectRef.current?.refreshParentSelect]);

    const createProject = useCallback(async (projectData) => {
        const result = await createProjectApi(projectData);

        if (result.status === 201) await getProjects(filters);
        else console.log("Error creating project:", result.data.error);
    }, [getProjects, filters]);

    const refreshProjects = useCallback(async () => {
        await getProjects(filters);
        await createProjectRef.current?.refreshParentSelect();
    }, [getProjects, filters, createProjectRef.current?.refreshParentSelect]);

    /*
        This function fetches project filters and projects based on those filters.
        This function funs on page load
    */
    const getProjectFilters = useCallback(async () => {
        const result = await getProjectFiltersApi();
        const data = result.data;
        const filters = data.filters;

        if (result.status === 200) {
            setFilters(filters);
            await getProjects(filters);
        } else console.log("Error fetching project filters:", data.error);
    }, []);

    const updateProjectFilters = useCallback(async (filters) => {
        const result = await updateProjectFiltersApi(filters);
        const data = result.data;
        const newFilters = data.filters;

        if (result.status === 200) {
            setFilters(newFilters);
            await getProjects(newFilters);
        } else console.log("Error updating project filters:", data.error);
    }, []);

    setAllowScroll(true);

    useEffect(() => {
        getProjectFilters();
    }, []);

    if (filters && projects) return (
        <div className="flex flex-col flex-1 gap-2 min-h-0">
            {/* <CreateProjectModal ref={createProjectRef} isOpen={createModalOpen} setIsOpen={setCreateModalOpen} createProject={createProject} filterType={filters.type} />
            <ProjectFilterModal isOpen={filterModalOpen} setIsOpen={setFilterModalOpen} filters={filters} setFilters={updateProjectFilters} /> */}
            {/* The following element is never displayed. I want to think it over, but I don't want to remove it yet. */}
            {false && (
                <div className="flex flex-row justify-between px-8 py-6 tracking-wide bg-violet-200 rounded-4xl">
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
                </div>
            )}
            <CreateProjectModal createProject={createProject} filterType={filters.type}>
                {(openModal) => (
                    <div className="flex-1 flex flex-col min-h-0">
                        <div className="flex flex-row m-2 mb-5 gap-3">
                            <h1 className="font-bold text-4xl pl-4">
                                Your Projects
                            </h1>
                            <div className="flex-1 flex flex-row justify-between items-center">
                                <ProjectFilterModal filters={filters} setFilters={updateProjectFilters}>
                                    {(openModal) => (
                                        <button onClick={openModal} className="inline-flex rounded-full bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 w-fit h-fit p-2 outline-none cursor-pointer transition-colors duration-200">
                                            <ListFilter size={20} />
                                        </button>
                                    )}
                                </ProjectFilterModal>
                                {projects.length !== 0 && (
                                    <button onClick={openModal} className="flex flex-row bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 items-center pl-3 pr-4.5 py-2 gap-1 cursor-pointer outline-none transition-colors duration-200">
                                        <Plus /> Create
                                    </button>
                                )}
                            </div>
                        </div>
                        <ProjectList projects={projects} labels={{ singular: "Project", plural: "Projects" }} refresh={refreshProjects} createProject={openModal} isMainPage />
                    </div>
                )}
            </CreateProjectModal>
        </div>
    );
}