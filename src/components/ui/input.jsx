import React from "react";

export function Input({ type = "text", title, placeholder, onChange }) {
    return (
        <div className="flex flex-col gap-2">
            <p>
                {title}
            </p>
            <input type={type} placeholder={placeholder} onChange={onChange} className="border border-slate-300 rounded-md p-2 w-100" />
        </div>
    );
}