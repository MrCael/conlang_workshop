import React from "react";

import { Hero } from "./sections/hero";
import { Tools } from "./sections/tools";
import { Showcase } from "./sections/showcase";
import { CTA } from "./sections/cta";
import { AboutCreator } from "./sections/aboutCreator";

export function Homepage() {
    return (
        <>
            <Hero />
            <Tools />
            {/* <Showcase /> */}
            <CTA />
            {/* <AboutCreator /> */}
        </>
    );
}