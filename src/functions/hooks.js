import React from "react";

/* External Functions */
import { useRef, useEffect, useContext } from "react";

/* Internal Constants */
import { UserContext } from "../components/contexts/userContext";
import { GlobalLayoutContext } from "../components/ui/layouts/globalLayout";
import { ToolLayoutContext } from "../components/ui/layouts/toolLayout";

/*
    This hook detects clicks outside the component it is attached to
*/
export function useOnClickOutside(callback) {
    const ref = useRef();

    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                callback();
            }
        }

        document.addEventListener("click", handleClick);

        return () => {
            document.removeEventListener("click", handleClick);
        }
    }, [ref]);

    return ref;
}

/*
    This hook uses the UserContext to pull in relevant user session data
*/
export function useAuth() {
    return useContext(UserContext);
}

/*
    This hook uses the GlobalLayoutContext to pull in the state variable that toggles the global sidebar
*/
export function useGlobalLayout() {
    return useContext(GlobalLayoutContext);
}

export function useToolLayout() {
    return useContext(ToolLayoutContext);
}