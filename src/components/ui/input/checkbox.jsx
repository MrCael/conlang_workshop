import React from "react";

/* External Components */
import { Check } from "lucide-react";

export function Checkbox({ onChange = () => {}, checked, children, ...props }) {
    return (
        <label className="group flex flex-row gap-1 h-fit cursor-pointer select-none" {...props}>
            <input type="checkbox" onChange={onChange} className="peer opacity-0 w-0 aspect-square" checked={checked} />
            <div className="flex items-center justify-center h-3.5 aspect-square rounded-full border border-slate-500 group-hover:border-slate-800 peer-focus:border-slate-800 text-slate-50 peer-checked:border-violet-400 peer-checked:bg-violet-400 peer-checked:group-hover:border-violet-500 peer-checked:group-hover:bg-violet-500 peer-checked:peer-focus:border-violet-500 peer-checked:peer-focus:bg-violet-500 my-auto">
                <Check size={10} strokeWidth={4.5} />
            </div>
            {children}
        </label>
    );
}