import React from "react";

export function Error({ messages }) {
    if (!messages) return null;

    return (
        <p className="text-red-500">
            {messages}
        </p>
    );
}