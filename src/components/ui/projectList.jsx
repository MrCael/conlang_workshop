import React from "react";

/* External Functions */
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

/* External Components */
import { Plus, ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { Link } from "react-router-dom";

/* Internal Components */
import { ProgressBar } from "../ui/progressBar";
import { Link as UILink } from "../ui/link";
import { OptionsPopover } from "./optionsPopover";

/* Internal Functions */
import { shortenText, toRelativeDateString, cn } from "../../functions/utils";
import { deleteProjectApi, duplicateProjectApi, restoreProjectApi } from "../../functions/endpoints";

function ProjectListItem({ project, refresh, isMainPage = false, ...props }) {
    const navigate = useNavigate();

    let lastEditedByString = `Last edited ${toRelativeDateString(project.lastUpdatedAt)}`;

    if (project.collaborators) lastEditedByString += ` by ${project.lastUpdatedByUsername}`;

    const options = [
        {
            label: "View",
            action: useCallback(() => {
                navigate(`/projects/${project.directory}/${project.id}`);
            }, [navigate, project.id])
        }
    ];

    if (project.deleted) options.push({
        label: "Restore",
        action: useCallback(async () => {
            await restoreProjectApi(project.projectType, project.id);
            await refresh();
        }, [refresh, project.projectType, project.id])
    });
    else options.push({
        label: "Open Editor",
        action: useCallback(() => {
            navigate("/editor/grammar-tables");
        }, [navigate])
    }, {
        label: "Duplicate",
        action: useCallback(async () => {
            await duplicateProjectApi(project.projectType, project.id);
            await refresh();
        }, [refresh, project.projectType, project.id])
    }, {
        label: "Delete",
        action: useCallback(async () => {
            await deleteProjectApi(project.projectType, project.id);
            await refresh();
        }, [refresh, project.projectType, project.id])
    });

    options.splice(2, 0, {
        label: "Share",
        action: () => {}
    });
    
    return (
        <div className="flex flex-col px-6 py-4 gap-2 bg-slate-50 rounded-3xl" {...props}>
            <div className="flex flex-col">
                <div className="flex flex-row justify-between items-center">
                    <div className="flex flex-col items-start gap-2">
                        {project.path.length > 0 && (
                            <div className="flex flex-row items-center gap-1">
                                {project.path.map((parent, index) => (
                                    <Fragment key={index}>
                                        <Link to={`/projects/${parent.directory}/${parent.id}`} className="hover:text-violet-400 focus:text-violet-400 hover:underline focus:underline cursor-pointer transition-colors duration-200">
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
                        <div className="flex flex-row items-center gap-2">
                            <UILink variant="header" color="slate" size="lg" className="font-semibold text-2xl mb-1" to={`/projects/${project.directory}/${project.id}`}>
                                {project.title}
                            </UILink>
                            {project.deleted && (
                                <span className="border border-violet-400 rounded-full px-2 py-0.5 text-sm text-violet-400">
                                    deleted
                                </span>
                            )}
                        </div>
                    </div>
                    <OptionsPopover iconSize={22} position="topRightTopLeft" borderColor="slate" options={options} className="self-start" />
                </div>
                {isMainPage && (
                    <p className="text-lg font-semibold">
                        {project.label}
                    </p>
                )}
            </div>
            <p>
                {shortenText(project.description, 100)}
            </p>
            <div className="w-[50%]">
                <ProgressBar progress={50} />
            </div>
            <p className="text-slate-500">
                {lastEditedByString}
            </p>
        </div>
    );
}

export function ProjectList({ projects, labels, refresh, createProject, parentName = null, isMainPage = false }) {
    if (projects.length === 0) {
        let missingProjectsText;
        
        if (!parentName) missingProjectsText = `${labels.plural} yet.`;
        else missingProjectsText = `${labels.plural} in ${parentName} yet.`;

        return (
            <div className={cn("flex-1 flex flex-col", !parentName ? "bg-violet-300 rounded-4xl p-2 gap-2 min-h-0 overflow-y-auto pr-3" : "")}>
                <div className={cn("flex flex-col", !parentName ? "m-auto text-center items-center text-3xl font-semibold gap-10" : "bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg")}>
                    <div className={cn("flex flex-col", !parentName ? "gap-2" : "self-center text-center leading-6")}>
                        <p>
                            You don't have any {missingProjectsText}
                        </p>
                        <p>
                            Create one now!
                        </p>
                    </div>
                    <button onClick={createProject} className={cn("flex flex-row bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full gap-1 items-center outline-none transition-colors duration-200", !parentName ? "pl-5 pr-7 py-5 cursor-pointer" : "self-center pl-3 pr-4 py-2")}>
                        <Plus size={!parentName ? 40 : 20} /> Create {labels.singular}
                    </button>
                </div>
            </div>
        );
    } else {
        return (
            <div className={cn("flex-1 flex flex-col rounded-4xl p-2 pr-3 gap-2 min-h-0 overflow-y-auto", !parentName ? "bg-violet-300" : "bg-slate-200 max-h-100")}>
                {projects.map((project, index) => (
                    <ProjectListItem key={index} project={project} refresh={refresh} isMainPage={isMainPage} />
                ))}
            </div>
        );
    }
}