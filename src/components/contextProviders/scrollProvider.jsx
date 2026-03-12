import { all } from "axios";
import React from "react";

/* External Components */
import { createContext, useState } from "react";

export const ScrollContext = createContext();

export function ScrollProvider({ children }) {
    const [allowScroll, setAllowScroll] = useState(true);

    return (
        <ScrollContext.Provider value={{ allowScroll, setAllowScroll }}>
            {children}
        </ScrollContext.Provider>
    );
}