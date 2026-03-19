import React from "react";

/* External Functions */
import { useRef, useEffect, useContext } from "react";

/* Internal Constants */
import { UserContext } from "../components/contextProviders/userProvider";
import { GlobalLayoutContext } from "../components/contextProviders/globalLayoutProvider";
import { ToolLayoutContext } from "../components/contextProviders/toolLayoutProvider";
import { ScrollContext } from "../components/contextProviders/scrollProvider";
import { EditableTextContext } from "../components/contextProviders/editableTextProvider";

/*
    This hook detects clicks outside the component it is attached to
*/
export function useOnClickOutside(callback, ref = useRef()) {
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
export function useUser() {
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

/*
    This hook executes a function any key from a defined list is pressed
*/
export function useOnKeyPressed(callback, keyList, detectingPress, ref = useState()) {
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (ref.current && keyList.some(key => e.code === key)) {
                callback();
            }
        }

        document.addEventListener("keydown", handleKeyPress);

        return () => {
            document.removeEventListener("keydown", handleKeyPress);
        }
    }, [ref, detectingPress]);

    return ref;
}

/*
    This hook uses the EditableTextContext to allow a editable text field to access a state variable holding
    a boolean value determining whether or not the field is being edited
*/
export function useEditableText() {
    return useContext(EditableTextContext);
}