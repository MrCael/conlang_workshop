import React from "react";

/* External Components */
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

/* Internal Functions */
import { useUser } from "./functions/hooks";
import { cn } from "./functions/utils";
import { useScroll } from "./functions/hooks";

/* Internal Components */
import { Header } from "./components/ui/header/header";
import { Homepage } from "./components/pages/homepage/homepage";
import { Footer } from "./components/ui/footer";
import { Signup } from "./components/pages/signup";
import { Login } from "./components/pages/login";
import { GlobalLayout } from "./components/ui/layouts/globalLayout";
import { Projects } from "./components/pages/projects";
import { UserProvider } from "./components/contextProviders/userProvider";
import { ToolLayout } from "./components/ui/layouts/toolLayout";
import { Languages } from "./components/pages/languages";
import { ScrollProvider } from "./components/contextProviders/scrollProvider";
import { ViewLinguisticNode } from "./components/pages/viewLinguisticNode";
import { ViewEcosystem } from "./components/pages/viewEcosystem";
import { WordGenerator } from "./components/pages/tools/wordGenerator/wordGenerator";

import "./app.css";

function ProtectedRouteWrapper() {
    const { userSession } = useUser();

    if (userSession.loading) return null; /* Possibly change this to some kind of loading page in the future. */
    else if (!userSession.user) {
        console.log("unauthorized");

        return <Navigate to="/login" replace />
    }

    return <Outlet />
}

function AppContent() {
    const { allowScroll } = useScroll();

    const blurButtonsOnClick = (e) => {
        const clickable = e.target.closest("a, button");
        if (!clickable) return;

        clickable.blur();
    };

    return (
        <BrowserRouter>
            <div className="flex flex-col min-h-screen bg-slate-200 text-slate-800" onClick={blurButtonsOnClick}>
                {/* This wrapper allow scrolling to happen inside only on the pages it is necessary */}
                {/* It may be slightly buggy, but I don't know yet */}
                <div className={cn(allowScroll ? "h-screen" : "flex-1", "flex flex-col")}>
                    <Header />
                    <main className="flex flex-col flex-1 min-h-0">
                        <Routes>
                            <Route path="/" element={<Homepage />} exact />
                            <Route path="/signup" element={<Signup />} />
                            <Route path="/login" element={<Login />} />
                            <Route element={<ProtectedRouteWrapper />}>
                                <Route element={<GlobalLayout />}>
                                    <Route path="/projects" element={<Projects />} />
                                    <Route path="/projects/ecosystems/:ecosystemId" element={<ViewEcosystem />} />
                                    <Route path="/projects/linguistic-nodes/:nodeId" element={<ViewLinguisticNode />} />
                                    <Route path="/tools" element={<>Tools</>} />
                                    <Route path="/docs" element={<>Documentation</>} />
                                    <Route path="/resources" element={<>Resources</>} />
                                    <Route path="/community" element={<>Community</>} />
                                    <Route path="/config" element={<>Configuration</>} />
                                    <Route element={<ToolLayout />}>
                                        <Route path="/editor/grammar-tables" element={<>Grammar Tables</>} />
                                        <Route path="/editor/word-generator" element={<WordGenerator />} />
                                    </Route>
                                </Route>
                            </Route>
                        </Routes>
                    </main>
                </div>
            </div>
            <Footer />
        </BrowserRouter>
    );
}

export default function App() {
    return (
        <ScrollProvider>
            <UserProvider>
                <AppContent />
            </UserProvider>
        </ScrollProvider>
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