import React from "react";

/* External Functions */
import { useState } from "react";

/* External Components */
import { ArrowRight, SquarePen, Share, Plus, EllipsisVertical, CircleUserRound, Star } from "lucide-react";

/* Internal Constants */
import { ecosystems, quickLinks } from "../../functions/utils";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";

/* Internal Components */
import { Button } from "../ui/button";
import { Link as UILink } from "../ui/link";
import { Popover } from "../ui/popover";
import { Options } from "../ui/options";

function Collaborators({ collaborators }) {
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
        <div className="flex flex-col bg-slate-50 border border-violet-200 rounded-3xl p-4 gap-2" {...props}>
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
                <Collaborators collaborators={ecosystem.collaborators} />
            </div>
            <div className="text-slate-500 leading-4.5">
                <p>
                    Last Edited {ecosystem.lastEditedTimestamp}
                </p>
                <p>
                    By <UILink to="#" variant="inline">{ecosystem.lastEditedUser}</UILink>
                </p>
            </div>
        </div>
    );
}

function QuickLinkCard({ title, Source, ...props }) {
    return (
        <button className="group outline-none rounded-3xl">
            <div className="flex flex-col bg-slate-50 border border-violet-200 rounded-3xl p-4 group-hover:bg-violet-400 group-focus:bg-violet-400 cursor-pointer h-48 w-52.5" {...props}>
                <Source size={70} className="text-slate-300 m-auto group-hover:text-white group-focus:text-white" />
                <p className="text-slate-500 mx-auto group-hover:text-white group-focus:text-white">
                    {title}
                </p>
            </div>
        </button>
    );
}

export function Dashboard() {
    setAllowScroll(true);

    return (
        <div className="flex flex-col flex-1 gap-2">
            <div className="flex flex-row justify-between px-8 py-6 tracking-wide bg-violet-200 rounded-4xl border border-violet-300">
                <div className="flex flex-col text-start items-start">
                    <h1 className="font-bold text-2xl mb-3">
                        Continue Editing <UILink to="#" variant="inline" className="text-violet-400">Taqva-miir</UILink>
                    </h1>
                    <p className="flex flex-row text-slate-500 gap-2">
                        Last worked on: <span className="flex flex-row items-center text-slate-800 gap-2">Grammar <ArrowRight size={20} /> Verb Agreement</span>
                    </p>
                    {/* <p className="text-slate-500">
                        Today
                    </p> */}
                </div>
                <div className="flex items-center">
                    <Button variant="solid" size="md" className="">Resume Editing</Button>
                </div>
            </div>
            {/* <div className="flex-1 flex flex-row gap-2">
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
            </div> */}
                <div className="flex-1 flex flex-row gap-2">
                    <div className="flex-1 flex flex-col rounded-4xl py-3 px-5 gap-2">
                        <div className="flex flex-row items-center justify-between mx-5">
                            <h3 className="font-semibold text-xl">
                                Your Ecosystems
                            </h3>
                            <Button variant="solid" size="sm" className="flex flex-row pl-2.5 gap-1">
                                <Plus /> Create
                            </Button>
                        </div>
                        <div className="flex-1 flex flex-col items-stretch">
                            <div className="flex flex-col bg-slate-50 border border-violet-200 rounded-4xl py-3 px-5 gap-2">
                                <div>
                                    <h4 className="font-semibold">
                                        The Refugium
                                    </h4>
                                </div>
                                <div className="">
                                    <p>
                                        Families: 3
                                    </p>
                                    <p>
                                        Languages: 12
                                    </p>
                                </div>
                                <div className="text-slate-500 leading-4">
                                    <p>
                                        Last edited Today
                                    </p>
                                    <p>
                                        By Biblaridion
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 rounded-4xl py-3 px-5">
                        <div className="flex flex-row items-center justify-between mx-5">
                            <h3 className="font-semibold text-xl">
                                Your Families
                            </h3>
                            <Button variant="solid" size="sm" className="flex flex-row pl-2.5 gap-1">
                                <Plus /> Create
                            </Button>
                        </div>
                        <div className="flex-1 flex flex-col"></div>
                    </div>
                    <div className="flex-1 rounded-4xl py-3 px-5">
                        <div className="flex flex-row items-center justify-between mx-5">
                            <h3 className="font-semibold text-xl">
                                Your Languages
                            </h3>
                            <Button variant="solid" size="sm" className="flex flex-row pl-2.5 gap-1">
                                <Plus /> Create
                            </Button>
                        </div>
                        <div className="flex-1 flex flex-col"></div>
                    </div>
                </div>
        </div>
    );
}