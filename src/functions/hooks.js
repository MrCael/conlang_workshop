import React from "react";

/* External Functions */
import { useRef, useEffect, useContext } from "react";

/* Internal Constants */
import { UserContext } from "../components/contexts/userProvider";
import { GlobalLayoutContext } from "../components/contexts/globalLayoutProvider";
import { ToolLayoutContext } from "../components/ui/layouts/toolLayout";
import { ScrollContext } from "../components/contexts/scrollProvider";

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

/*
    This hook uses the ToolLayoutContext to pull in the state variable that toggles the tool sidebar
*/
export function useToolLayout() {
    return useContext(ToolLayoutContext);
}

/*
    This hook uses the ScrollContext to allow content in a page to scroll only when necessary
*/
export function useScroll() {
    return useContext(ScrollContext);
}