import React from "react";

/* External Functions */
import { useRef } from "react";

/* External Components */
import { Plus } from "lucide-react";

/* Internal Components */
import { Title as EditableTitle } from "../ui/editable/title";
import { Field as EditableField } from "../ui/editable/field";

export function Project() {
    const scrollRef = useRef();

    return (
        <div className="flex-1 flex flex-col gap-2">
            <EditableTitle defaultTitle="New Project" className="text-4xl rounded-4xl pl-6 pr-7 pt-2 pb-3" />
            <div ref={scrollRef} className="flex-1 flex flex-col gap-2 rounded-4xl bg-violet-300 p-2 overflow-y-scroll pr-4">
                <EditableField title="Description" parentRef={scrollRef} />
                <div className="flex flex-col gap-2">
                    <div className="flex fles-row justify-between items-center">
                        <h2 className="font-semibold text-2xl ml-6">
                            Families
                        </h2>
                        <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                            <Plus /> <p>Create</p>
                        </button>
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                            <div className="flex flex-col self-center text-center leading-6">
                                <p>You don't have any Families in this project yet.</p>
                                <p>Create one now!</p>
                            </div>
                            <button className="flex flex-row self-center gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center">
                                <Plus /> Create Family
                            </button>
                        </div>
                        {/* <div className="flex-1 flex flex-col bg-slate-200 rounded-4xl px-3 py-4 gap-2 max-h-50 overflow-y-scroll">
                            <div className="flex flex-col bg-slate-50 rounded-4xl px-3 py-4">
                                <p>Testing 1</p>
                                <p>Testing 1</p>
                                <p>Testing 1</p>
                            </div>
                            <div className="flex flex-col bg-slate-50 rounded-4xl px-3 py-4">
                                <p>Testing 1</p>
                                <p>Testing 1</p>
                                <p>Testing 1</p>
                            </div>
                        </div> */}
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex fles-row justify-between items-center">
                        <h2 className="font-semibold text-2xl ml-6">
                            Goals
                        </h2>
                        <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                            <Plus /> <p>Create</p>
                        </button>
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                            <div className="flex flex-col self-center text-center leading-6">
                                <p>You don't have any goals for this project yet.</p>
                                <p>Create one now!</p>
                            </div>
                            <button className="flex flex-row self-center gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center">
                                <Plus /> Create Goal
                            </button>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex fles-row justify-between items-center">
                        <h2 className="font-semibold text-2xl ml-6">
                            Notes
                        </h2>
                        {/* <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                            <Plus /> <p>Create</p>
                        </button> */}
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                            {/* <div className="flex flex-col leading-6">
                                <p>This project doesn't have any Families yet,</p>
                                <p>Create one now!</p>
                            </div>
                            <button className="flex flex-row gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center">
                                <Plus /> Create Family
                            </button> */}
                            <p className="text-center self-center">You currently have no notes on this project</p>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex fles-row justify-between items-center">
                        <h2 className="font-semibold text-2xl ml-6">
                            Comments
                        </h2>
                        {/* <button className="flex flex-row items-center gap-1 bg-violet-400 rounded-full hover:bg-violet-500 text-slate-50 pl-3 pr-4.5 py-2">
                            <Plus /> <p>Create</p>
                        </button> */}
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className="flex flex-col bg-slate-200 rounded-4xl px-6 py-4 gap-4 text-lg">
                            {/* <div className="flex flex-col leading-6">
                                <p>This project doesn't have any Families yet,</p>
                                <p>Create one now!</p>
                            </div>
                            <button className="flex flex-row gap-1 bg-violet-400 text-slate-50 hover:bg-violet-500 rounded-full pl-3 pr-4 py-2 items-center">
                                <Plus /> Create Family
                            </button> */}
                            <p className="text-center self-center">You currently have no comments on this project</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}