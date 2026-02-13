import React from "react";

import { Section } from "../../../ui/section";
import { Header as UIHeader } from "../../../ui/header";
import { Button } from "../../../ui/button";

export function CTA() {
    return (
        <Section>
            <div className="bg-violet-400 rounded-4xl px-8 py-18 text-white gap-16 flex flex-col items-center text-center">
                <UIHeader size="xl">
                    Ready to bring your conlang to life?
                </UIHeader>
                <p className="text-xl px-20">
                    Join our community of conlangers and start creating your conlang today! Whether you're a beginner or a seasoned linguist, Conlang Workshop is designed to help you at every step of the process.
                </p>
                <Button variant="white" size="lg">
                    Get Started for Free
                </Button>
            </div>
        </Section>
    );
}