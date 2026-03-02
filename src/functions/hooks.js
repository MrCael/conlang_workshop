import React from "react";

/* External Functions */
import { useRef, useEffect, useContext } from "react";

/* Internal Constants */
import { UserContext } from "../components/contexts/userContext";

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