/* External Functions */
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useEffect } from "react";

/* Internal functions */
import { useScroll } from "./hooks";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function setAllowScroll(bool) {
    const { setAllowScroll } = useScroll();

    useEffect(() => {
        setAllowScroll(bool);
    }, []);
}