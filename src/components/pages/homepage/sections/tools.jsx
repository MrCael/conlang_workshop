import React from "react";

/* External Components */
import { ArrowRight, BookOpen, FileText, Languages, PenTool, Sparkles, Zap } from "lucide-react";

/* Internal Components */
import { Card } from "../../../ui/card";
import { Section } from "../../../ui/section";
import { Link as InlineLink } from "../../../ui/links/inline";

const toolCards = [
    {
        title: "Word Generator",
        description: "Create words using custom rules that filter directly into your lexicon!",
        icon: Sparkles
    },
    {
        title: "Evolution Hub",
        description: "Apply sound changes, merge morphemes, branch languages, borrow vocabulary, and so much more!",
        icon: Zap
    },
    {
        title: "Grammar Tables",
        description: "Build tables for phonology, morphology, syntax, and anything else you can think of!",
        icon: PenTool
    },
    {
        title: "IPA Keyboard",
        description: "A customizable IPA keyboard that works across the site, so you can easily add phonetic details to your language!",
        icon: Languages
    },
    {
        title: "Gloss Index",
        description: "Link meanings to your morphemes with a customizable gloss index that links directly to your grammar tables!",
        icon: BookOpen
    },
    {
        title: "Export & Share",
        description: "Share and collaborate with anyone on the platform, or export your language for use in external projects!",
        icon: FileText
    }
];

export function Tools() {
    return (
        <Section>
            <div className="py-8 text-left mx-auto">
                <h2 className="font-bold text-5xl">
                    Everything in One Place
                </h2>
                <div className="flex flex-row mx-auto justify-between items-center">
                    <p className="text-xl mt-4 max-w-2xl">
                        A unified toolkit built to simplify complexity and streamline your creative process
                    </p>
                    <InlineLink href="/tools" className="inline-flex text-violet-400 gap-2">
                        Explore all tools <ArrowRight className="text-violet-400"/>
                    </InlineLink>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-8 place-items-center">
                {toolCards.map((card, index) => {
                    const Icon = card.icon; // Extract the lucide-react icon component from the card object

                    return (
                        <Card variant="feature" size="sm" key={index}>
                            <Icon className="text-violet-600" />
                            <h4 className="font-bold text-lg">
                                {card.title}
                            </h4>
                            <p>
                                {card.description}
                            </p>
                        </Card>
                    );
                })}
            </div>
        </Section>
    );
}