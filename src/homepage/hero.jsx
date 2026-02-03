import React from "react";

import { NavLink } from "react-router-dom";

export function Hero() {
    return (
        // <div className="w-100 border-bottom bg-secondary">
        //     <div className="tag-line bg-dark text-light">
        //         <p className="px-2">Tag line here</p>
        //     </div>
        // </div>
        <section className="py-16 sm:py-24 bg-[#fef8f0]">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="grid gap-10 lg:grid-cols-2 lg:gap-12 items-center">
                    <div className="flex flex-col justify-center">
                        <div className="inline-block mb-4">
                            <span className="text-xs uppercase tracking-wide px-2 py-1 bg-slate-700 text-[#fef8f0] border-2 border-slate-700 rounded-lg transition-all duration-500 ease-in-out">
                                Made by a conlang nerd, for conlang nerds
                            </span>
                        </div>
                        <h1 className="text-4xl sm:text-5xl tracking-tight text-slate-900 mb-6">
                            Build your conlang{" "}
                            <span className="underline decoration-4 decoration-blue-500">without the headache</span>
                        </h1>
                        <p className="text-base sm:text-lg text-slate-700 mb-8 leading-relaxed">
                            Honestly, I got tired of managing spreadsheets and random notes
                            for my own conlangs. So I built this. Now you can organize your
                            phonology, lexicon, and grammar all in one place.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <NavLink size="lg" className="text-base bg-blue-500 hover:bg-blue-600 text-white border-2 border-blue-600 transition-all duration-500 ease-in-out">
                                Try it out
                                {/* <ArrowRight className="ml-2 h-5 w-5" /> */}
                            </NavLink>
                            <NavLink size="lg" variant="outline" className="text-base border-2 border-[#c5cdd8] bg-white hover:bg-[#f5f7fa] transition-all duration-500 ease-in-out">
                                See some examples
                            </NavLink>
                        </div>
                        <p className="text-sm text-slate-600 mt-4">
                            Free to use. No credit card required.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}