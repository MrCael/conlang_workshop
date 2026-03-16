import React from "react";

/* External Functions */
import { useState } from "react";

/* External Components */
import { ArrowRight, SquarePen, Share, Plus, EllipsisVertical, CircleUserRound } from "lucide-react";

/* Internal Constants */
import { ecosystems, quickLinks } from "../../functions/utils";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";

/* Internal Components */
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Link as UILink } from "../ui/link";
import { Popover } from "../ui/popover";
import { Options } from "../ui/options";

function EcosystemCollaborators({ collaborators }) {
    if (collaborators.length == 0) return <p>No Collaborators</p>;

    return (
        <p className="flex flex-row gap-1">
            Collaborators: {collaborators.map((collaborator, index) => (
                <collaborator.Source key={index} className="cursor-pointer" />
            ))}
        </p>
    );
}

function EcosystemCard({ ecosystem, ...props }) {
    const [optionsShown, setOptionsShown] = useState(false);

    const popoverData = {
        variant: "options",
        Source: EllipsisVertical,
        size: 20,
        popoverShown: optionsShown,
        setPopoverShown: setOptionsShown,
        content: <Options />
    };

    return (
        <Card variant="ecosystem" {...props}>
            <div className="flex flex-row justify-between">
                <h3 className="flex font-semibold text-lg w-fit h-fit hover:text-violet-400">
                    {ecosystem.name}
                </h3>
                <Popover data={popoverData} borderColor="violet" />
            </div>
            <div className="flex flex-col leading-6">
                <p>
                    Families: {ecosystem.families}
                </p>
                <p>
                    Languages: {ecosystem.languages}
                </p>
                <EcosystemCollaborators collaborators={ecosystem.collaborators} />
            </div>
            <div className="text-slate-500 leading-4.5">
                <p>
                    Last Edited {ecosystem.lastEditedTimestamp}
                </p>
                <p>
                    By <UILink to="#" variant="inline">{ecosystem.lastEditedUser}</UILink>
                </p>
            </div>
        </Card>
    );
}

function QuickLinkCard({ title, Source, ...props }) {
    return (
        <button className="group outline-none">
            <Card variant="quickLink" {...props}>
                <Source size={70} className="text-slate-300 m-auto group-hover:text-white group-focus:text-white" />
                <p className="text-slate-500 mx-auto group-hover:text-white group-focus:text-white">
                    {title}
                </p>
            </Card>
        </button>
    );
}

export function Dashboard() {
    setAllowScroll(true);

    return (
        <div className="flex flex-col flex-1 gap-4">
            <div className="flex flex-row justify-between px-8 py-6 tracking-wide bg-violet-100 rounded-4xl border border-violet-200">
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
            <div className="flex-1 flex flex-row gap-2">
                <div className="flex-1 flex flex-col gap-1">
                    <h2 className="font-bold text-xl ml-2">
                        Your Ecosystems
                    </h2>
                    <div className="flex-1 flex flex-col gap-2">
                        {ecosystems.map((ecosystem, index) => (
                            <EcosystemCard key={index} ecosystem={ecosystem} />
                        ))}
                    </div>
                </div>
                <div className="flex flex-col gap-1 mx-4">
                    <h2 className="font-bold text-xl ml-2">
                        Quick Links
                    </h2>
                    <div className="flex flex-row gap-2">
                        {quickLinks.map((quickLink, index) => (
                            <QuickLinkCard key={index} title={quickLink.title} Source={quickLink.Source} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}