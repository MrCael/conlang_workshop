import React from "react";

/* External Imports */
import { useState, useEffect } from "react";
import { Dot } from "lucide-react";

/* Internal Imports */
import { VisualDisplay } from "./views/visual/visualDisplay";
import { GrammarEditor } from "./views/text/grammarEditor";
import { cn } from "../../../../functions/utils";

// export const WordGeneratorContext = createContext();

export function WordGenerator() {
    /* Revised State Variables */
    const [activeState, setActiveState] = useState({ phonemes: [], classes: [], syllableStructures: [], wordStructures: [], rules: [] });
    const [activeText, setActiveText] = useState("");
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [openDisplay, setOpenDisplay] = useState("VISUAL");

    return (
        <div className="flex-1 grid grid-cols-3 gap-2 min-h-0 min-w-0">
            <div className="flex flex-col col-span-2 gap-2 min-h-0 min-w-0">
                <div className="flex flex-row justify-between items-center">
                    <h1 className="font-bold text-4xl pl-4">
                        Word Generator
                    </h1>
                    <div className="flex flex-row gap-2">
                        <button onClick={() => setOpenDisplay(openDisplay === "VISUAL" ? "TEXT" : "VISUAL")} className={cn(openDisplay === "VISUAL" && hasUnsavedChanges ? "pr-3 pl-2" : "px-3", "flex flex-row items-center gap-0.5 bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 py-2 cursor-pointer outline-none transition-colors duration-200")}>
                            {openDisplay === "VISUAL" && hasUnsavedChanges && <Dot size={50} className="-m-4" />}
                            Toggle Display
                        </button>
                        {/* <button onClick={resetDisplay} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                            Clear
                        </button> */}
                    </div>
                </div>
                {openDisplay === "VISUAL" ? <VisualDisplay /> : <GrammarEditor setActiveState={setActiveState} setActiveText={setActiveText} setHasUnsavedChanges={setHasUnsavedChanges} />}
            </div>
            <div className="flex flex-col col-span-1 gap-2 min-h-0 min-w-0">
                <div className="flex flex-row justify-between items-center">
                    <h1 className="font-bold text-4xl pl-4">
                        Results
                    </h1>
                    <div className="flex flex-row gap-2">
                        <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                            Export
                        </button>
                        <button className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 rounded-full text-slate-50 px-3 py-2 cursor-pointer outline-none transition-colors duration-200">
                            Clear
                        </button>
                    </div>
                </div>
                <div className="flex-1 flex flex-col rounded-4xl bg-slate-50 px-5 py-3 overflow-hidden"></div>
            </div>
        </div>
    );
}