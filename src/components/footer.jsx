import React from "react";

import { Link as UILink } from "./ui/link";
import { Header as UIHeader } from "./ui/header";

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
                    <UIHeader size="lg" asChild>
                        <a href="#">
                            Conlang Workshop
                        </a>
                    </UIHeader>
                    <p>
                        Some description text here, maybe a mission statement or something. Maybe some links to social media or a newsletter signup form. Who knows!
                    </p>
                </div>
                {footerLists.map((list) => (
                    <div key={list.title} className="flex flex-col gap-1">
                        <UIHeader size="sm" asChild>
                            <a href="#">
                                {list.title}
                            </a>
                        </UIHeader>
                        {list.items.map((item) => (
                            <UILink key={item} href="#">
                                {item}
                            </UILink>
                        ))}
                    </div>
                ))}
            </div>
            <div className="flex mx-5 my-10 justify-between">
                <p>© 2026 Conlang Workshop. All rights reserved.</p>
                <div className="flex flex-row gap-5">
                    <p>Privacy Policy</p>
                    <p>Terms of Service</p>
                </div>
            </div>
        </div>
    );
}