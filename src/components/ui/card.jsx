import React from "react";

export function Card({ title, description, icon: Icon }) {
    return (
        <div key={title} className="border border-violet-200 bg-violet-100 rounded-lg p-6 h-50 flex flex-col gap-3 transition-all duration-400 ease-in-out hover:shadow-lg hover:scale-105">
            <Icon className="text-violet-600" />
            <h2 className="text-lg font-bold">{title}</h2>
            <p>{description}</p>
        </div>
    )
}