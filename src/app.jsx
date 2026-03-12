import React from "react";

/* External Components */
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { createContext, useState } from "react";

/* Internal Functions */
import { useAuth } from "./functions/hooks";
import { cn } from "./functions/utils";

/* Internal Components */
import { Header } from "./components/ui/header/header";
import { Homepage } from "./components/pages/homepage/homepage";
import { Footer } from "./components/ui/footer";
import { Signup } from "./components/pages/signup";
import { Login } from "./components/pages/login";
import { GlobalLayout } from "./components/ui/layouts/globalLayout";
import { Dashboard } from "./components/pages/dashboard";
import { UserProvider } from "./components/contexts/userContext";
import { ToolLayout } from "./components/ui/layouts/toolLayout";
import { Languages } from "./components/pages/languages";

import "./app.css";

export const ScrollContext = createContext();

function ProtectedRoute({ element }) {
    const { userSession } = useAuth();

    if (!userSession.user && !userSession.loading) {
        return <Navigate to="/login" replace />
    }

    return element
}

export default function App() {
    const [allowScroll, setAllowScroll] = useState(true);

    const handleLinkClick = (e) => {
        const clickable = e.target.closest("a, button");
        if (!clickable) return;

        clickable.blur();
    };

    return (
        <ScrollContext.Provider value={{ allowScroll, setAllowScroll }}>
            <UserProvider>
                <BrowserRouter>
                    <div className="flex flex-col min-h-screen bg-linear-to-b from-slate-200 via-slate-200 to-violet-50 text-slate-800" onClick={handleLinkClick}>
                        {/* This wrapper allow scrolling to happen inside only on the pages it is necessary */}
                        {/* It may be slightly buggy, but I don't know yet */}
                        <div className={cn(allowScroll ? "h-screen" : "flex-1", "flex flex-col")}>
                            <Header />
                            <main className="flex flex-col flex-1 min-h-0">
                                <Routes>
                                    <Route path="/" element={<Homepage />} exact />
                                    <Route path="/signup" element={<Signup />} />
                                    <Route path="/login" element={<Login />} />
                                    <Route element={<GlobalLayout />}>
                                        <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard />} />} />
                                        <Route element={<ToolLayout />}>
                                            <Route path="/editor" element={<ProtectedRoute element={<></>} />} />
                                        </Route>
                                        <Route path="/languages" element={<ProtectedRoute element={<Languages />} />} />
                                    </Route>
                                </Routes>
                            </main>
                        </div>
                    </div>
                    <Footer />
                </BrowserRouter>
            </UserProvider>
        </ScrollContext.Provider>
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