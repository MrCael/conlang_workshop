import React from "react";

/* Internal Components */
import { Link as UILink } from "./link";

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
        title: "Administrative",
        items: [
            "Suggest a Feature",
            "Report a Bug",
            "Contact Me Directly", // `mailto:` protocol
            "Newsletter",
            "Changelog",
            "Roadmap"
        ],
    }
];

export function Footer() {
    return (
        <footer className="flex flex-col justify-center bg-violet-200 border border-transparent border-t-violet-200 text-violet-dull">
            <div className="flex flex-row justify-between ml-5 mr-10 mt-10">
                <div className="flex flex-col justify-center w-170 gap-4">
                    <UILink to="/" variant="header" color="violet" size="lg">
                        Conlang Workshop
                    </UILink>
                    <p>
                        Some description text here, maybe a mission statement or something. Maybe some links to social media or a newsletter signup form. Who knows!
                    </p>
                </div>
                {footerLists.map((list, index) => (
                    <div key={index} className="flex flex-col gap-1">
                        <UILink to="#" variant="header" color="violet">
                            {list.title}
                        </UILink>
                        {list.items.map((item, itemIndex) => (
                            <UILink key={itemIndex} to="/" variant="inline" >
                                {item}
                            </UILink>
                        ))}
                    </div>
                ))}
            </div>
            <div className="flex mx-5 mt-10 mb-3 justify-between">
                <p>© 2026 Conlang Workshop. All rights reserved.</p>
                <div className="flex flex-row gap-5">
                    <UILink to="#" variant="inline">Privacy Policy</UILink>
                    <UILink to="#" variant="inline">Terms of Service</UILink>
                </div>
            </div>
        </footer>
    );
}