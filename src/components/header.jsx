import React from "react";

import { Button } from "./ui/button";

const links = [
    { name: "Tools", href: "/tools" },
    { name: "Examples", href: "/examples" },
    { name: "Docs", href: "/docs" },
    { name: "About", href: "/about" }
];

export function Header() {
    return (
        <header className="flex items-center justify-between px-4 py-2 border-b border-slate-300 bg-slate-200">
            <a href="/" className="font-bold text-lg">
                Conlang Workshop
            </a>
            <div className="flex gap-3">
                {links.map((link) => (
                    <Button key={link.name} variant="transparent" size="sm" asChild>
                        <a href={link.href}>
                            {link.name}
                        </a>
                    </Button>
                ))}
            </div>
            <div className="flex gap-3">
                <Button variant="outline" size="sm" asChild>
                    <a href="/login">
                        Log in
                    </a>
                </Button>
                <Button variant="solid" size="sm" asChild>
                    <a href="/signup">
                        Sign up
                    </a>
                </Button>
            </div>
        </header>
    );
}