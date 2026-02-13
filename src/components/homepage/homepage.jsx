import React from "react";

import { Hero } from "./hero";
import { Tools } from "./tools";
import { Showcase } from "./showcase";
import { CTA } from "./cta";
import { AboutCreator } from "./aboutCreator";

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