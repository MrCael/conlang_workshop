import React from "react";

/* External Functions */
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

/* External Components */
import { Plus, ArrowRight, EllipsisVertical } from "lucide-react";

/* Internal Components */
import { ProgressBar } from "../ui/progressBar";
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";

/* Internal Functions */
import { setAllowScroll, shortenText } from "../../functions/utils";
import { createProject, getProjects as getProjectsApi } from "../../functions/endpoints";

export function Dashboard() {
    const [projects, setProjects] = useState(null);
    const navigate = useNavigate();

    setAllowScroll(true);

    async function handleCreateProject() {
        const result = await createProject();
        const project_id = result.data.project.id;

        if (result.status === 201) navigate(`/project/${project_id}`);
        else console.log("Error creating project:", result.data.error);
    }

    useEffect(() => {
        async function getProjects() {
            const projects = await getProjectsApi();
            console.log(projects);

            if (projects.status === 200) setProjects(projects.data.projects);
            else console.log("Error fetching projects:", projects.data.error);
        }
        
        getProjects();
    }, []);

    return (
        <div className="flex flex-col flex-1 gap-2 min-h-0">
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
                <div className="flex flex-row m-2 mb-3 justify-between">
                    <h1 className="font-bold text-4xl pl-4">
                        Your Projects
                    </h1>
                    {projects && <button className="flex flex-row bg-violet-400 hover:bg-violet-500 rounded-full text-slate-50 items-center pl-3 pr-4.5 py-2 gap-1 cursor-pointer">
                        <Plus /> Create
                    </button>}
                </div>
                <div className="flex-1 flex flex-col bg-violet-300 rounded-4xl p-2 gap-2 min-h-0 overflow-y-auto pr-3">
                    {/* This container (v) is conditionally rendered based on if the user has current projects or not */}
                    {!projects && <div className="flex flex-col m-auto text-center items-center text-3xl font-semibold gap-10">
                        <div className="flex flex-col gap-2">
                            <p>
                                You don't have any projects yet.
                            </p>
                            <p>
                                Create one now!
                            </p>
                        </div>
                        <button onClick={handleCreateProject} className="flex flex-row bg-violet-400 hover:bg-violet-500 rounded-full text-slate-50 items-center pl-5 pr-7 py-5 gap-1 cursor-pointer">
                            <Plus size={40} /> Create Project
                        </button>
                    </div>}
                    {projects && projects.map((project) => (
                        <div key={project.id} className="flex flex-col px-6 py-4 gap-2 bg-slate-50 rounded-3xl">
                            <div className="flex flex-row justify-between items-center">
                                <h2 className="font-semibold text-2xl mb-2">
                                    {project.title}
                                </h2>
                                <EllipsisVertical size={22} />
                            </div>
                            <p>
                                {shortenText(project.description, 100)}
                            </p>
                            <div className="w-[50%]">
                                <ProgressBar progress={50} />
                            </div>
                            <p className="text-slate-500">
                                {`Last edited on ${project.last_updated_at} by ${project.last_updated_by_username}`}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}