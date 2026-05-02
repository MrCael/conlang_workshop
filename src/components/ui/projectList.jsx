import React from "react";

/* External Functions */
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

/* External Components */
import { Plus } from "lucide-react";

/* Internal Components */
import { ProgressBar } from "../ui/progressBar";
import { Link as UILink } from "../ui/link";
import { OptionsPopover } from "./optionsPopover";

/* Internal Functions */
import { shortenText, toRelativeDateString, cn } from "../../functions/utils";
import { deleteProjectApi, duplicateProjectApi } from "../../functions/endpoints";

function ProjectListItem({ project, refresh, ...props }) {
    const navigate = useNavigate();

    let lastEditedByString = `Last edited ${toRelativeDateString(project.last_updated_at)}`;

    if (project.collaborators) lastEditedByString += ` by ${project.last_updated_by_username}`;

    const actions = {
        onOpen: useCallback(() => {
            navigate(`/projects/${project.id}?from=${project.type}`);
        }, [navigate, project.id]),

        onDuplicate: useCallback(async () => {
            const result = await duplicateProjectApi(project.id);

            refresh(projects => [result.data.project, ...projects]);
        }, [refresh, project.id]),

        onShare: useCallback(() => {}, []),

        onDelete: useCallback(async () => {
            const result = await deleteProjectApi(project.id);

            refresh(projects => projects.filter(project => project.id != result.data.project.id));
        }, [refresh, project.id])
    };

    return (
        <div className="flex flex-col px-6 py-4 gap-2 bg-slate-50 rounded-3xl" {...props}>
            <div className="flex flex-row justify-between items-center">
                <UILink variant="header" color="slate" size="lg" className="font-semibold text-2xl mb-2" to={`/projects/${project.id}?from=${project.type}`}>
                    {project.title}
                </UILink>
                <OptionsPopover iconSize={22} position="top_right_top_left" borderColor="slate" actions={actions} />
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

export function ProjectList({ projects, labels, refresh, createProject, parentName = null, }) {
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
                    <button onClick={createProject} className={cn("flex flex-row bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full gap-1 items-center outline-none", !parentName ? "pl-5 pr-7 py-5 cursor-pointer" : "self-center pl-3 pr-4 py-2")}>
                        <Plus size={!parentName ? 40 : 20} /> Create {labels.singular}
                    </button>
                </div>
            </div>
        );
    } else {
        return (
            <div className={cn("flex-1 flex flex-col rounded-4xl p-2 pr-3 gap-2 min-h-0 overflow-y-auto", !parentName ? "bg-violet-300" : "bg-slate-200 max-h-100")}>
                {projects.map((project) => (
                    <ProjectListItem key={project.id} project={project} refresh={refresh} />
                ))}
            </div>
        );
    }
}