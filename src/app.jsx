import React from "react";

import { Header } from "./components/header";
import { Homepage } from "./components/homepage/homepage";
import { Footer } from "./components/footer";

import "./app.css";

export default function App() {
    return (
        <div className="min-h-screen bg-linear-to-b from-slate-200 via-violet-50 to-violet-50 text-slate-800">
            <Header />
            <Homepage />
            <Footer />
        </div>
    );
}