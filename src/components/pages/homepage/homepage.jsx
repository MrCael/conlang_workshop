import React from "react";

/* Internal Components */
import { Hero } from "./sections/hero";
import { Tools } from "./sections/tools";
import { CTA } from "./sections/cta";

export function Homepage() {
    return (
        <main>
            <Hero />
            <Tools />
            <CTA />
        </main>
    );
}