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
import { shortenText } from "../../functions/utils";
import { createProject, deleteProject } from "../../functions/endpoints";

function ProjectListItem({ project, reload, ...props }) {
    const navigate = useNavigate();

    let lastEditedByString = `Last edited on ${project.last_updated_at}`;

    if (project.collaborators) lastEditedByString += ` by ${project.last_updated_by_username}`;

    const onOpen = useCallback(() => {
        navigate(`/projects/${project.id}`);
    }, [navigate, project.id]);

    const onDuplicate = useCallback(() => {}, []);

    const onShare = useCallback(() => {}, []);

    const onDelete = useCallback(async () => {
        await deleteProject(project.id);
        reload();
    }, [reload, project.id]);

    return (
        <div className="flex flex-col px-6 py-4 gap-2 bg-slate-50 rounded-3xl" {...props}>
            <div className="flex flex-row justify-between items-center">
                <UILink variant="header" color="slate" size="lg" className="font-semibold text-2xl mb-2" to={`/projects/${project.id}`}>
                    {project.title}
                </UILink>
                <OptionsPopover iconSize={22} position="top_right_top_left" borderColor="slate" actions={{ onOpen, onDuplicate, onShare, onDelete }} />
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

export function ProjectList({ projects, type, reload }) {
    if (!projects) {
        const navigate = useNavigate();

        const handleCreateProject = async () => {
            const result = await createProject();
    
            if (result.status === 201) navigate(`/projects/${result.data.project.id}`);
            else console.log("Error creating ecosystem:", result.data.error);
        };

        return (
            <div className="flex-1 flex flex-col bg-violet-300 rounded-4xl p-2 gap-2 min-h-0 overflow-y-auto pr-3">
                <div className="flex flex-col m-auto text-center items-center text-3xl font-semibold gap-10">
                    <div className="flex flex-col gap-2">
                        <p>
                            You don't have any Ecosystems yet.
                        </p>
                        <p>
                            Create one now!
                        </p>
                    </div>
                    <button onClick={handleCreateProject} className="flex flex-row bg-violet-400 hover:bg-violet-500 rounded-full text-slate-50 items-center pl-5 pr-7 py-5 gap-1 cursor-pointer">
                        <Plus size={40} /> Create Ecosystem
                    </button>
                </div>
            </div>
        );
    } else {
        return (
            <div className="flex-1 flex flex-col bg-violet-300 rounded-4xl p-2 gap-2 min-h-0 overflow-y-auto pr-3">
                {projects.map((project) => (
                    <ProjectListItem key={project.id} project={project} reload={reload} />
                ))}
            </div>
        );
    }
}