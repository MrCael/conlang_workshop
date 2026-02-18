import React from "react";

/* External Components */
import { ArrowRight } from "lucide-react";

/* Internal Components */
import { Button } from "../ui/button";
import { Link as InlineLink } from "../ui/links/inline";
import { Card } from "../ui/card";

export function Dashboard() {
    return (
        <div className="flex flex-col gap-2 m-2 w-full">
            <div className="flex flex-row justify-between px-4 py-2 tracking-wide bg-violet-100 rounded-4xl border border-violet-200">
                <div className="flex flex-col text-start items-start gap-1 my-6 ml-8">
                    <h1 className="font-bold text-xl mb-3">
                        Continue Editing <InlineLink to="#" variant="default" className="text-violet-400">Taqva-miir</InlineLink>
                    </h1>
                    <p className="flex flex-row text-slate-500 gap-2">
                        Last worked on: <span className="flex flex-row items-center text-slate-800 gap-2">Grammar <ArrowRight size={20} /> Verb Agreement</span>
                    </p>
                    <p className="text-slate-500">
                        Today
                    </p>
                </div>
                <div className="flex items-center mr-8">
                    <Button variant="solid" size="md" className="">Resume Editing</Button>
                </div>
            </div>
            <div>
                <h2 className="font-bold text-lg ml-2 mb-2">
                    Your Languages
                </h2>
                <div className="flex flex-row">
                    <Card variant="dashboard">
                        <div className="flex flex-row justify-between">
                            <h3 className="font-semibold">
                                Language Card
                            </h3>
                            <p>
                                Progress
                            </p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}