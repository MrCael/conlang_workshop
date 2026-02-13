import React from "react";

import { Link as InlineLink } from "./ui/link";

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
        <div className="flex flex-col justify-center bg-violet-50 border border-transparent border-t-violet-200 h-70 text-[#6f5c8a]">
            <div className="flex flex-row justify-between ml-5 mr-10 mt-10">
                <div className="flex flex-col justify-center w-170 gap-4">
                    <a href="#" className="text-2xl font-bold">
                        Conlang Workshop
                    </a>
                    <p>
                        Some description text here, maybe a mission statement or something. Maybe some links to social media or a newsletter signup form. Who knows!
                    </p>
                </div>
                {footerLists.map((list) => (
                    <div key={list.title} className="flex flex-col gap-1">
                        <a href="#" className="font-bold">{list.title}</a>
                        {list.items.map((item) => (
                            <InlineLink key={item} href="#">
                                {item}
                            </InlineLink>
                        ))}
                    </div>
                ))}
            </div>
            <div className="flex ml-5 my-10 justify-center">
                <p>© 2026 Conlang Workshop. All rights reserved.</p>
            </div>
        </div>
    );
}