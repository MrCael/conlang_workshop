import React from "react";

/* External Functions */
import { useState, useEffect } from "react";

/* External Components */
import { BrowserRouter, Routes, Route } from "react-router-dom";

/* Internal Components */
import { Header } from "./components/ui/header/header";
import { Homepage } from "./components/pages/homepage/homepage";
import { Footer } from "./components/ui/footer";
import { Signup } from "./components/pages/signup";
import { Login } from "./components/pages/login";
import { Layout } from "./components/ui/Layout";
import { Dashboard } from "./components/pages/dashboard";

/* Internal Classes */
import { AuthState } from "./authState";

import "./app.css";

export default function App() {
    const [loggedIn, setLoggedIn] = useState(AuthState.Unauthenticated);

    const handleLinkClick = (e) => {
        const clickable = e.target.closest("a, button");
        if (!clickable) return;

        clickable.blur();
    };

    useEffect(() => {
        async function getAuthState() {
            const initialCheck = await fetch("/api/me", { method: "get" });
            const initialStatus = initialCheck?.status;

            if (initialStatus === 200) {
                setLoggedIn(AuthState.Authenticated);
            } else if (initialStatus === 401) {
                const refresh = await fetch("/api/refresh", { method: "post" });

                if (refresh?.status === 200) {
                    const secondaryCheck = await fetch("/api/me", { method: "get" });

                    if (secondaryCheck?.status) {
                        setLoggedIn(AuthState.Authenticated);
                    }
                }
            }
        }

        getAuthState();
    }, []);

    return (
        <BrowserRouter>
            <div className="min-h-screen bg-linear-to-b from-slate-200 via-violet-50 to-violet-50 text-slate-800" onClick={handleLinkClick}>
                <Header loggedIn={loggedIn} onLogout={() => setLoggedIn(false)} />
                <Routes>
                    <Route path="/" element={<Homepage />} exact />
                    <Route path="/signup" element={<Signup onLogin={() => setLoggedIn(true)} />} />
                    <Route path="/login" element={<Login onLogin={() => setLoggedIn(true)} />} />
                    <Route element={<Layout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                    </Route>
                </Routes>
                <Footer />
            </div>
        </BrowserRouter>
    );
}

/*
    The homepage definitely needs some work...



    BIGGEST CHANGE TO MAKE!!!
    I need to emphasize that the Grammar Tables tool is effectively google sheets and docs in the same tool,
    because that is what people really want. 
    


    Sections to make later:
    - Showcase (show off some conlangs made with the app, maybe with a little interview with the creator of each one)
    - Featured articles (link to some of the best articles on the blog)
    - About the creator (a little blurb about me and why I made this app)

    - Testimonials (quotes from users about how the app has helped them in their conlanging journey) * AI Generated *
    - FAQ (answer some common questions about the app and conlanging in general) * AI Generated *
    - Contact (a way for users to get in touch with me, maybe a form or an email address) * AI Generated *



    I really want to emphasize how this site makes conlanging accessible even for the very beginners,
    and those who don't want to need a subscription to use the integrated tools.

    Also, I would love to clearly explain the big differences between free and paid tools (possibly, maybe not a good idea?)

    It might be nice to showcase how the site facilitates the creative process for beginners who just need information and the basics,
    and for the most advanced who can make use of the full capabilities of the tools.



    I would love to emphasize the community aspect of the the site as well,
    and make it a place where conlangers can share their work, get feedback, and collaborate on projects together.

    In my dreams, this is the official conlanging website. I want to start strong towards that goal by emphasizing the community features,
    and hopefully getting established conlangers involved.
*/