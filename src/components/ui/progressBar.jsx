import React from "react";

import { cn } from "../../functions/utils";

export function ProgressBar({ progress }) {
    if (progress < 0) progress = 0;
    if (progress > 100) progress = 100;

    const width = `${progress}%`;

    return (
        <div className="h-4 w-full bg-slate-200 rounded-full">
            <div className="h-4 rounded-full bg-violet-400" style={{ width: width }}></div>
        </div>
    );
}