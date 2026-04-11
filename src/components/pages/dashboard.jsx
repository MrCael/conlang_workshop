import React from "react";

/* External Functions */
import { useEffect, useState } from "react";

/* External Components */
import { Plus, ArrowRight } from "lucide-react";

/* Internal Components */
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";
import { ProjectList } from "../ui/projectList";

/* Internal Functions */
import { setAllowScroll, shortenText } from "../../functions/utils";
import { createProject, getProjects as getProjectsApi } from "../../functions/endpoints";

export function Dashboard() {
    const [projects, setProjects] = useState(null);

    setAllowScroll(true);

    useEffect(() => {
        async function getProjects() {
            const projects = await getProjectsApi();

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
                <div className="flex flex-row m-2 mb-5 justify-between">
                    <h1 className="font-bold text-4xl pl-4">
                        Your Ecosystems
                    </h1>
                    {projects && <button className="flex flex-row bg-violet-400 hover:bg-violet-500 rounded-full text-slate-50 items-center pl-3 pr-4.5 py-2 gap-1 cursor-pointer">
                        <Plus /> Create
                    </button>}
                </div>
                <ProjectList projects={projects} type="ecosystem" />
            </div>
        </div>
    );
}