import React from "react";

import { Link } from "react-router-dom";

import { Button } from "./ui/button";
import { Header as UIHeader } from "./ui/header";

const links = [
    { name: "Tools", href: "/tools" },
    { name: "Examples", href: "/examples" },
    { name: "Docs", href: "/docs" },
    { name: "About", href: "/about" }
];

export function Header() {
    return (
        <header className="flex items-center justify-between px-4 py-2 border-b border-slate-300 bg-slate-200">
            <UIHeader size="lg" asChild>
                <Link to="/">
                    Conlang Workshop
                </Link>
            </UIHeader>
            <div className="flex gap-3">
                {links.map((link) => (
                    <Button key={link.name} variant="hover" size="sm" asChild>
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
                    <Link to="/signup">
                        Sign up
                    </Link>
                </Button>
            </div>
        </header>
    );
}