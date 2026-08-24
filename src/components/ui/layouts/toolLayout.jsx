import React from "react";

/* External Functions */
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

const tools = [
    { title: "Grammar Tables", path: "/editor/grammar-tables" },
    { title: "Word Generator", path: "/editor/word-generator" }
];

export function ToolLayout() {
    const location = useLocation();
    const navigate = useNavigate();

    const [currentTool, setCurrentTool] = useState(tools.find((tool) => tool.path === location.pathname)?.title || tools[0].title);

    return (
        <div className="flex-1 flex flex-col min-h-0 gap-2">
            <div className="flex flex-row gap-2">
                {tools.map((tool) => {
                    if (currentTool === tool.title) return (
                        <div key={tool.title} className="bg-violet-400 border border-violet-400 text-slate-50 cursor-default rounded-full text-sm px-3 py-1 transition-all duration-200 outline-none">
                            {tool.title}
                        </div>
                    );
                    else {
                        const changeTool = (tool) => {
                            setCurrentTool(tool.title);
                            navigate(tool.path);
                        };

                        return (
                            <button key={tool.title} onClick={() => changeTool(tool)} className="bg-slate-200 text-violet-400 border border-violet-400 hover:bg-violet-400 hover:border-violet-400 hover:text-slate-50 focus:bg-violet-400 focus:border-violet-400 focus:text-slate-50 cursor-pointer  rounded-full text-sm px-3 py-1 transition-all duration-200 outline-none">
                                {tool.title}
                            </button>
                        );
                    }
                })}
            </div>
            <Outlet />
        </div>
    );
}