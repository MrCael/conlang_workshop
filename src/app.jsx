import React from "react";

/* External Functions */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

/* External Components */
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/* Internal Classes */
import { AuthState } from "./authState";

/* Internal Functions */
import { getMe } from "./functions/endpoints";

/* Internal Components */
import { Header } from "./components/ui/header/header";
import { Homepage } from "./components/pages/homepage/homepage";
import { Footer } from "./components/ui/footer";
import { Signup } from "./components/pages/signup";
import { Login } from "./components/pages/login";
import { Layout } from "./components/ui/Layout";
import { Dashboard } from "./components/pages/dashboard";
import { AuthProvider } from "./components/contexts/authContext";

import "./app.css";

function ProtectedRoute({ isAuthenticated, Component }) {
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    return Component
} 

export default function App() {
    const [authState, setAuthState] = useState(AuthState.Unauthenticated);

    const handleLinkClick = (e) => {
        const clickable = e.target.closest("a, button");
        if (!clickable) return;

        clickable.blur();
    };

    useEffect(() => {
        async function getAuthState() {
            const response = await getMe();
            
            if (response?.status === 200) {
                setAuthState(AuthState.Authenticated);
            }
        }

        getAuthState();
    }, []);

    return (
        <AuthProvider>
            <BrowserRouter>
                <div className="min-h-screen bg-linear-to-b from-slate-200 via-violet-50 to-violet-50 text-slate-800" onClick={handleLinkClick}>
                    <Header isAuthenticated={authState === AuthState.Authenticated} onLogout={() => setAuthState(AuthState.Unauthenticated)} />
                    <Routes>
                        <Route path="/" element={<Homepage />} exact />
                        <Route path="/signup" element={<Signup onLogin={() => setAuthState(AuthState.Authenticated)} />} />
                        <Route path="/login" element={<Login onLogin={() => setAuthState(AuthState.Authenticated)} />} />   
                        <Route element={<Layout />}>
                            <Route path="/dashboard" element={<ProtectedRoute isAuthenticated={authState === AuthState.Authenticated} Component={<Dashboard />} />} />
                        </Route>
                    </Routes>
                    <Footer />
                </div>
            </BrowserRouter>
        </AuthProvider>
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