import React from "react";

/* External Components */
import { ArrowRight, SquarePen, Share, Plus, EllipsisVertical } from "lucide-react";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";

/* Internal Components */
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { ProgressBar } from "../ui/progressBar";
import { Link as UILink } from "../ui/link";

function LanguageCard({ language, ...props }) {
    return (
        <Card variant="language" {...props}>
            <div className="flex flex-col items-start border-b border-slate-300 pb-3 gap-1">
                <h3 className="flex font-semibold text-lg w-full">
                    <p className="hover:text-violet-400">
                        {language}
                    </p>
                    <button className="group ml-auto outline-none">
                        <EllipsisVertical size={20} className="p-1 w-fit h-fit text-slate-400 rounded-full group-hover:bg-violet-400 group-hover:text-white group-focus:bg-violet-400 group-focus:text-white" />
                    </button>
                </h3>
                <p className="text-sm bg-slate-200 rounded-full px-2">
                    Progress Tag
                </p>
            </div>
            <div className="flex flex-col items-start gap-2 border-b border-slate-200 pb-3">
                <p className="text-sm text-slate-600">
                    Last Edited: Today
                </p>
                <ProgressBar progress={10} />
            </div>
            <div className="flex flex-row gap-4">
                <button className="group flex items-center gap-1 rounded-full hover:bg-violet-400 focus:bg-violet-400 px-2 cursor-pointer outline-none">
                    <SquarePen size={15} className="group-hover:text-white group-focus:text-white"/>
                    <p className="group-hover:text-white group-focus:text-white">
                        Edit
                    </p>
                </button>
                <button className="group flex items-center gap-1 rounded-full hover:bg-violet-400 focus:bg-violet-400 px-2 cursor-pointer outline-none">
                    <Share size={15} className="group-hover:text-white group-focus:text-white" />
                    <p className="group-hover:text-white group-focus:text-white">
                        Share
                    </p>
                </button>
            </div>
        </Card>
    );
}

function QuickLinkCard({ title, Source, ...props }) {
    return (
        <button className="group outline-none">
            <Card variant="quickLink" {...props}>
                <Source size={70} className="text-slate-300 m-auto group-hover:text-white group-focus:text-white" />
                <p className="text-slate-500 ml-auto group-hover:text-white group-focus:text-white">
                    {title}
                </p>
            </Card>
        </button>
    );
}

export function Dashboard() {
    const languages = [
        "Taqva-miir",
        "Ilothwi",
        "Nekachti",
        "Edun",
    ];

    const quickLinks = [
        {
            title: "Create New Language",
            Source: Plus
        },
    ];

    setAllowScroll(false);

    return (
        <div className="flex flex-col flex-1 justify-between">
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
            <div className="flex flex-col gap-1">
                <h2 className="font-bold text-xl ml-2">
                    Your Languages
                </h2>
                <div className="flex flex-row gap-1">
                    {languages.map((language, index) => (
                        <LanguageCard key={index} language={language} />
                    ))}
                </div>
            </div>
            <div className="flex flex-col gap-1">
                <h2 className="font-bold text-xl ml-2">
                    Quick Links
                </h2>
                <div className="flex flex-row gap-1">
                    {quickLinks.map((quickLink, index) => (
                        <QuickLinkCard key={index} title={quickLink.title} Source={quickLink.Source} />
                    ))}
                </div>
            </div>
        </div>
    );
}