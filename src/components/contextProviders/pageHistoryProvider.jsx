import React, { useEffect } from "react";

/* External Functions */
import { createContext, useMemo, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";

/* External Components */
import { Outlet } from "react-router-dom";

export const PageHistoryContext = createContext();

export function PageHistoryProvider({ children }) {
    const [pageHistory, setPageHistory] = useState([]);

    const navigate = useNavigate();

    const pageHistoryComponent = useMemo(() => (
        <div>
            {pageHistory.map((page, index) => (
                <>
                    <a key={index} href={page.path}>
                        {page.title}
                    </a>
                    {index < pageHistory.length - 1 && " > "}
                </>
            ))}
        </div>
    ), [pageHistory]);

    const navigateHistory = useCallback((path) => {
        if (!pageHistory.some(page => page.path === path)) return;

        const newHistory = [...pageHistory];

        while (newHistory.length && newHistory.at(-1).path !== path) {
            newHistory.pop();
        }

        setPageHistory(newHistory);
        navigate(newHistory.at(-1).path);
    }, [pageHistory, navigate]);

    const addPage = useCallback((title) => {
        setPageHistory(prev => {
            if (prev.at(-1) && prev.at(-1).title === title) return prev;
            else return [...prev, { title, path: `${window.location.pathname}${window.location.search}`}];
        });
    }, []);

    const navigateToLastPage = useCallback(() => {
        navigateHistory(pageHistory.at(-2).path);
    }, [pageHistory, navigateHistory]);

    const clearPageHistory = useCallback(() => {
        setPageHistory([]);
    }, []);

    useEffect(() => console.log(pageHistory), [pageHistory]);

    return (
        <PageHistoryContext.Provider value={{ pageHistory, pageHistoryComponent, navigateHistory, addPage, navigateToLastPage, clearPageHistory }}>
            <Outlet />
        </PageHistoryContext.Provider>
    );
}