import React from "react";

/* External Functions */
import { useRef, useEffect, useContext } from "react";

/* Internal Constants */
import { UserContext } from "../components/contextProviders/userProvider";
import { GlobalLayoutContext } from "../components/contextProviders/globalLayoutProvider";
import { ToolLayoutContext } from "../components/contextProviders/toolLayoutProvider";
import { ScrollContext } from "../components/contextProviders/scrollProvider";
import { WordGeneratorContext } from "../components/pages/tools/wordGenerator";

/* This hook detects clicks outside the component it is attached to */
export function useOnClickOutside(callback, refs) {
    const callbackRef = useRef(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        const handleClick = (e) => {
            if (refs.every((ref) => ref.current) && !refs.some((ref) => ref.current.contains(e.target))) {
                callbackRef.current(e);
            }
        };

        document.addEventListener("mousedown", handleClick);

        return () => {
            document.removeEventListener("mousedown", handleClick);
        };
    }, [refs]);

    return refs;
}

/* This hook uses the UserContext to pull in relevant user session data */
export function useUser() {
    return useContext(UserContext);
}

/* This hook uses the GlobalLayoutContext to pull in the state variable that toggles the global sidebar */
export function useGlobalLayout() {
    return useContext(GlobalLayoutContext);
}

/* This hook uses the ToolLayoutContext to pull in the state variable that toggles the tool sidebar */
export function useToolLayout() {
    return useContext(ToolLayoutContext);
}

/* This hook uses the ScrollContext to allow content in a page to scroll only when necessary */
export function useScroll() {
    return useContext(ScrollContext);
}

/* This hook executes a function any key from a defined list is pressed */
export function useOnKeyPressed(callback, keyList, ref = useRef()) {
    const callbackRef = useRef(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        const handleKeyPress = (e) => {
            if (ref.current && keyList.some((key) => e.key === key)) {
                callbackRef.current(e);
            }
        };

        document.addEventListener("keydown", handleKeyPress);

        return () => {
            document.removeEventListener("keydown", handleKeyPress);
        };
    }, [ref]);

    return ref;
}

/* This hook uses the WordGeneratorContext to provide necessary word generator state variables to section components */
export function useWordGenerator() {
    return useContext(WordGeneratorContext);
}

/* This hook functions the same as the useEffect hook, but does not run on initial render */
export function useUpdateEffect(callback, dependencies) {
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) isFirstRender.current = false;
        else return callback();
    }, dependencies);
}