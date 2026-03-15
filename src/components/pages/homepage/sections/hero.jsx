import React from "react";

/* External Functions */
import { motion } from "framer-motion";

/* External Components */
import { ArrowRight } from "lucide-react";
import { Link } from "../../../ui/link";

/* Internal Components */
import { Button } from "../../../ui/button";

export function Hero() {
    return (
        <div className="mx-auto px-20 py-30 text-center">
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
            >
                <span className="inline-block px-4 py-2 mb-6 text-sm font-semibold tracking-wide uppercase bg-violet-100 rounded-full border border-violet-200">
                    Your Language, Your Rules
                </span>
                <h1 className="font-bold text-7xl">
                    Create Conlangs
                    <br />
                    <span className="text-violet-400 underline decoration-violet-200 italic">With Ease</span>
                </h1>
                <p className="text-2xl mt-8 mb-13 max-w-2xl mx-auto">
                    A simple place for conlanging—from phonology to pragmatics and word generation to evolution,
                    Conlang Workshop has all the tools you need.
                </p>
                <div className="flex gap-8 justify-center">
                    <Button variant="outline" size="lg" asChild>
                        <a href="/tools">
                            Explore Tools
                        </a>
                    </Button>
                    <Button variant="solid" size="lg" className="shadow-2xl inline-flex items-center gap-2" asChild>
                        <Link to="/dashboard">
                            Start Conlanging <ArrowRight />
                        </Link>
                    </Button>
                </div>
            </motion.div>
        </div>
    );
}