import React from "react";

/* Internal Components */
import { Link as InlineLink } from "./links/inline";
import { Link as HeaderLink } from "./links/header";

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
        <footer className="flex flex-col justify-center bg-violet-50 border border-transparent border-t-violet-200 h-70 text-violet-dull">
            <div className="flex flex-row justify-between ml-5 mr-10 mt-10">
                <div className="flex flex-col justify-center w-170 gap-4">
                    <HeaderLink to="/" color="violet" size="lg">
                        Conlang Workshop
                    </HeaderLink>
                    <p>
                        Some description text here, maybe a mission statement or something. Maybe some links to social media or a newsletter signup form. Who knows!
                    </p>
                </div>
                {footerLists.map((list, index) => (
                    <div key={index} className="flex flex-col gap-1">
                        <HeaderLink to="#" color="violet" size="sm">
                            {list.title}
                        </HeaderLink>
                        {list.items.map((item, itemIndex) => (
                            <InlineLink href="/" variant="default" key={itemIndex}>
                                {item}
                            </InlineLink>
                        ))}
                    </div>
                ))}
            </div>
            <div className="flex mx-5 my-10 justify-between">
                <p>© 2026 Conlang Workshop. All rights reserved.</p>
                <div className="flex flex-row gap-5">
                    <InlineLink to="#" variant="default">Privacy Policy</InlineLink>
                    <InlineLink to="#" variant="default">Terms of Service</InlineLink>
                </div>
            </div>
        </footer>
    );
}