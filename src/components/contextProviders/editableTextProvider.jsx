import React from "react";

/* External Functions */
import { useState, createContext } from "react";

export const EditableTextContext = createContext();

export function EditableTextProvider({ children }) {
    const [editing, setEditing] = useState(false);

    return (
        <EditableTextContext.Provider value={{ editing, setEditing }}>
            {children}
        </EditableTextContext.Provider>
    );
}