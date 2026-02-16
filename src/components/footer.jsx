import React from "react";

import { Link as UILink } from "./ui/link";

const footerLists = [
    {
        title: "Tools",
        items: [
            "Word Generator",
            "Evolution Hub",
            "Grammar Tables",
            "IPA Keyboard",
            "Gloss Index"
        ],
    },
    {
        title: "Community",
        items: [
            "Featured",
            "Gallery",
            "Forum",
            "Articles"
        ],
    },
    {
        title: "Resources",
        items: [
            "Index Diachronica",
            "IPA Reference",
            "Conlanging Guide",
            "Articles"
        ],
    },
    {
        title: "Contact",
        items: [
            "Suggest a Feature",
            "Report a Bug",
            "Contact Me Directly", // `mailto:` protocol
            "Newsletter"
        ],
    }
];

export function Footer() {
    return (
        <div className="flex flex-col justify-center bg-violet-50 border border-transparent border-t-violet-200 h-70 text-violet-dull">
            <div className="flex flex-row justify-between ml-5 mr-10 mt-10">
                <div className="flex flex-col justify-center w-170 gap-4">
                    <a href="#" className="font-bold text-2xl outline-none focus:text-slate-800">
                        Conlang Workshop
                    </a>
                    <p>
                        Some description text here, maybe a mission statement or something. Maybe some links to social media or a newsletter signup form. Who knows!
                    </p>
                </div>
                {footerLists.map((list) => (
                    <div key={list.title} className="flex flex-col gap-1">
                        <a href="#" className="font-bold outline-none focus:text-slate-800">
                            {list.title}
                        </a>
                        {list.items.map((item) => (
                            <UILink href="#" variant="default" key={item} >
                                {item}
                            </UILink>
                        ))}
                    </div>
                ))}
            </div>
            <div className="flex mx-5 my-10 justify-between">
                <p>© 2026 Conlang Workshop. All rights reserved.</p>
                <div className="flex flex-row gap-5">
                    <UILink to="#" variant="default">Privacy Policy</UILink>
                    <UILink to="#" variant="default">Terms of Service</UILink>
                </div>
            </div>
        </div>
    );
}