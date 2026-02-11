import React from "react";

export function Header() {
    return (
        <header className="flex items-center justify-between px-4 py-2">
            <a href="/" className="text-[#6f5c8a] font-bold text-lg">
                Conlang Workshop
            </a>
            <div className="flex gap-3">
                <a href="/features" className="rounded-full text-[#6f5c8a] hover:bg-violet-100 hover:text-black px-4 py-2">
                    Features
                </a>
                <a href="/examples" className="rounded-full text-[#6f5c8a] hover:bg-violet-100 hover:text-black px-4 py-2">
                    Examples
                </a>
                <a href="/docs" className="rounded-full text-[#6f5c8a] hover:bg-violet-100 hover:text-black px-4 py-2">
                    Docs
                </a>
                <a href="/about" className="rounded-full text-[#6f5c8a] hover:bg-violet-100 hover:text-black px-4 py-2">
                    About
                </a>
            </div>
            <div className="flex gap-3">
                <button className="rounded-full border border-violet-400 text-violet-400 hover:border-transparent hover:bg-violet-400 hover:text-white px-4 py-2">
                    Log in
                </button>
                <button className="rounded-full bg-violet-400 text-white hover:bg-violet-500 px-4 py-2">
                    Sign up
                </button>
            </div>
        </header>
    );
}