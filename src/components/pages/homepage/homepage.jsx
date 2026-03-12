import React from "react";

/* Internal Functions */
import { setAllowScroll } from "../../../functions/utils";

/* Internal Components */
import { Hero } from "./sections/hero";
import { Tools } from "./sections/tools";
import { CTA } from "./sections/cta";

export function Homepage() {
    setAllowScroll(false);

    return (
        <>
            <Hero />
            <Tools />
            <CTA />
        </>
    );
}