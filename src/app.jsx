import React from "react";

import { motion } from "framer-motion";
import { Card, CardContent } from "./components/ui/card";
import { Button } from "./components/ui/button";

import { Header } from "./components/header";

import "./app.css";

export default function App() {
    return (
        <div className="min-h-screen bg-linear-to-b from-slate-200 via-slate-100 to-slate-50 text-gray-800"> {/* bg-slate-50 */}
            <Header />
        </div>
    );
}

// const features = [
//     {
//         title: "Word Generator",
//         description: "Create words using custom phoneme inventories, syllable structures, and probability weights."
//     },
//     {
//         title: "Sound Change Engine",
//         description: "Apply diachronic sound changes step by step and watch your language evolve naturally."
//     },
//     {
//         title: "Grammar & Documentation",
//         description: "Build tables for morphology, syntax, and usage notes — all neatly organized in tabs."
//     }
// ];

// <div className="min-h-screen bg-linear-to-br from-[#f6f3ff] via-[#faf9ff] to-[#fdfdff] text-gray-800">
        //     <header className="max-w-6xl mx-auto px-6 pt-16 pb-12">
        //         <motion.h1
        //             initial={{ opacity: 0, y: 10 }}
        //             animate={{ opacity: 1, y: 0 }}
        //             transition={{ duration: 0.6, ease: "easeOut" }}
        //             className="text-4xl md:text-5xl font-semibold tracking-tight"
        //         >
        //             A home for your constructed languages
        //         </motion.h1>
        //         <p className="mt-4 max-w-2xl text-lg text-gray-600">
        //             Build words, evolve sounds, document grammar, and explore linguistic ideas — all in one calm, creative space.
        //         </p>
        //         <div className="mt-8 flex gap-4">
        //             <Button className="rounded-2xl bg-[#b9a6ff] hover:bg-[#a894f5] text-white px-6 py-3 shadow-sm">
        //                 Start a Language
        //             </Button>
        //             <Button variant="outline" className="rounded-2xl px-6 py-3">
        //                 Explore Features
        //             </Button>
        //         </div>
        //     </header>
        //     <main className="max-w-6xl mx-auto px-6 pb-24">
        //         <section className="grid md:grid-cols-3 gap-6">
        //             {features.map((feature) => (
        //                 <motion.div
        //                     key={feature.title}
        //                     whileHover={{ y: -4 }}
        //                     transition={{ type: "spring", stiffness: 200, damping: 20 }}
        //                 >
        //                     <Card className="rounded-3xl border-none shadow-md bg-white/70 backdrop-blur">
        //                         <CardContent className="p-6">
        //                             <h3 className="text-xl font-medium mb-2">{feature.title}</h3>
        //                             <p className="text-gray-600 text-sm leading-relaxed">
        //                                 {feature.description}
        //                             </p>
        //                         </CardContent>
        //                     </Card>
        //                 </motion.div>
        //             ))}
        //         </section>
        //         <section className="mt-24 text-center">
        //             <h2 className="text-3xl font-semibold">Designed for conlangers, not corporations</h2>
        //             <p className="mt-4 max-w-2xl mx-auto text-gray-600">
        //                 No dashboards. No metrics. Just tools that feel like a notebook, a sketchpad, and a sound lab combined.
        //             </p>
        //         </section>
        //     </main>
        //     <footer className="text-center py-10 text-sm text-gray-500">
        //         Made with care by an indie developer · ✦
        //     </footer>
        // </div>