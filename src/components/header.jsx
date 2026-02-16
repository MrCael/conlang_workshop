import React from "react";

import { Link } from "react-router-dom";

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
            <Link to="/" className="font-bold text-2xl outline-none focus:text-violet-dull">
                Conlang Workshop
            </Link>
            <div className="flex gap-3">
                {links.map((link) => (
                    <Button key={link.name} variant="hover" size="sm" asChild>
                        <a href="#">
                            {link.name}
                        </a>
                    </Button>
                ))}
            </div>
            <div className="flex gap-3">
                <Button variant="outline" size="sm" onClick={(e) => e.currentTarget.blur()} asChild>
                    <Link to="/login">
                        Log in
                    </Link>
                </Button>
                <Button variant="solid" size="sm" onClick={(e) => e.currentTarget.blur()} asChild>
                    <Link to="/signup">
                        Sign up
                    </Link>
                </Button>
            </div>
        </header>
    );
}