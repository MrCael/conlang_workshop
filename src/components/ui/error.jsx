import React from "react";

export function Error({ message }) {
    if (!message) return null;

    return (
        <p className="text-red-500">
            {message}
        </p>
    );
}