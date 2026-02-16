import React from "react";

export function InlineWrapper({ children }) {
    return (
        <div className="flex gap-3">
            {children}
        </div>
    );
}