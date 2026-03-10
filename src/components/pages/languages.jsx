import React from "react";

/* External Components */
import { EllipsisVertical, Star } from "lucide-react";

/* Internal Components */
import { ProgressBar } from "../ui/progressBar";

function LanguageListItem({ language, ...props }) {
    const progressData = language.progressData;

    return (
        <div className="flex flex-col rounded-3xl border-2 border-slate-200 px-3 py-2 gap-2" {...props}>
            <div className="flex flex-row">
                <h2 className="text-lg font-semibold">{language.name}</h2>
                <button className="group ml-auto outline-none">
                    <EllipsisVertical size={20} className="p-1 w-fit h-fit text-slate-400 rounded-full group-hover:bg-violet-400 group-hover:text-white group-focus:bg-violet-400 group-focus:text-white" />
                </button>
            </div>
            <div>
                <p>{language.description}</p>
            </div>
            <div className="flex flex-col mr-auto">
                <div className="flex flex-row gap-2"> {/* Could the information here be determined by language goals? */}
                    <p>Phonemes: {progressData.phonemes}</p>
                    <p>Words: {progressData.words}</p>
                    <p>Sound Changes: {progressData.soundChanges}</p>
                    <p>Stages: {progressData.stages}</p>
                </div>
                <ProgressBar progress={progressData.progress} />
            </div>
            <div className="flex flex-row text-slate-500 text-sm gap-4">
                <p>Last edited {language.lastEditedTime} by {language.lastEditedUser}</p>
                <p>Created on: {language.createdDate}</p>
            </div>
        </div>
    );
}

export function Languages() {
    const languages = [
        {
            name: "Taqva-miir",
            description: "A language created for Biblaridion's Conlang Case Study YouTube series",
            progressData: {
                phonemes: 25,
                words: 137,
                soundChanges: 105,
                stages: 3,
                progress: 45
            },
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "Nov. 4, 2019"
        },
        {
            name: "Ilothwi",
            description: "A language created for Biblaridion's conworld The Refugium",
            progressData: {
                phonemes: 25,
                words: 137,
                soundChanges: 105,
                stages: 3,
                progress: 45
            },
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "Jun. 9, 2020"
        },
        {
            name: "Nekachti",
            description: "A language created for Biblaridion's conworld The Refugium",
            progressData: {
                phonemes: 25,
                words: 137,
                soundChanges: 105,
                stages: 3,
                progress: 45
            },
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "May 31, 2019"
        },
        {
            name: "Edun",
            description: "A language created for Biblaridion's conworld The Refugium",
            progressData: {
                phonemes: 25,
                words: 137,
                soundChanges: 105,
                stages: 3,
                progress: 45
            },
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "Nov. 30, 2019"
        }
    ];

    return (
        <div className="flex-1 flex flex-col min-h-0 bg-slate-50 rounded-4xl border border-slate-200">
            <h1 className="mx-auto font-bold text-4xl my-4 shrink-0">My Languages</h1>
            <div className="flex-1 flex flex-col gap-2 m-2 pr-4 min-h-0 overflow-y-auto">
                {languages.map((language, index) => (
                    <LanguageListItem key={index} language={language} />
                ))}
            </div>
        </div>
    );
}