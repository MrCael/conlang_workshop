import React from "react";

/* External Components */
import { EllipsisVertical, Star } from "lucide-react";

/* Internal Functions */
import { setAllowScroll } from "../../functions/utils";

/* Internal Components */
import { ProgressBar } from "../ui/progressBar";

function LanguageListItem({ language, ...props }) {
    const progressData = language.progressData;

    return (
        <div className="flex flex-col rounded-3xl border-2 border-slate-200 pl-3 pr-2 py-2 gap-2" {...props}>
            <div className="flex flex-row justify-between">
                <div className="flex flex-row gap-2 items-center">
                    <h2 className="text-lg font-semibold h-fit">{language.name}</h2>
                    <p className="text-sm bg-slate-200 rounded-full px-2 w-fit h-fit">
                        Badge
                    </p>
                </div>
                <div>
                    <button className="group outline-none align-middle">
                        <EllipsisVertical size={20} className="p-1 w-fit h-fit text-slate-400 rounded-full group-hover:bg-violet-400 group-hover:text-white group-focus:bg-violet-400 group-focus:text-white" />
                    </button>
                </div>
            </div>
            <div>
                <p>{language.description}</p>
            </div>
            <div className="flex flex-col mr-auto gap-1">
                <div className="flex flex-row gap-6"> {/* Could the information here be determined by language goals? */}
                    <p>Phonemes: {progressData.phonemes}</p>
                    <p>Words: {progressData.words}</p>
                    <p>Sound Changes: {progressData.soundChanges}</p>
                    <p>Stages: {progressData.stages}</p>
                </div>
                <ProgressBar progress={progressData.progress} />
            </div>
            <div className="flex flex-col gap-1">
                {language.collaborators.length > 0 && <p>Collaborators: {language.collaborators.join(", ")}</p>}
                <div className="flex flex-row text-slate-500 text-sm gap-4">
                    <p>Last edited {language.lastEditedTime} by {language.lastEditedUser}</p>
                    <p>Created on: {language.createdDate} by {language.createdUser}</p>
                </div>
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
            collaborators: [],
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "Nov. 4, 2019",
            createdUser: "Biblaridion"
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
            collaborators: ["Artifexian"],
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "Jun. 9, 2020",
            createdUser: "Biblaridion"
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
            collaborators: ["Agma Schwa", "Artifexian", "MrCael"],
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "May 31, 2019",
            createdUser: "Biblaridion"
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
            collaborators: [],
            lastEditedTime: "Today",
            lastEditedUser: "Biblaridion",
            createdDate: "Nov. 30, 2019",
            createdUser: "Biblaridion"
        }
    ];

    setAllowScroll(true);

    return (
        <div className="flex-1 flex flex-col min-h-0 bg-slate-50 rounded-4xl border border-slate-200">
            <h1 className="mx-auto font-bold text-4xl my-4 shrink-0">My Languages</h1>
            <div className="flex-1 flex flex-col gap-2 my-2 ml-2 pr-4 min-h-0 overflow-y-auto">
                {languages.map((language, index) => (
                    <LanguageListItem key={index} language={language} />
                ))}
            </div>
        </div>
    );
}