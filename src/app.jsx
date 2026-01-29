import React from "react";

import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { Homepage } from "./homepage/homepage";
import { LoggedOutHeader } from "./headers/loggedOutHeader";

import './custom.scss';
import "./app.css";

export default function App() {
    return (
        <BrowserRouter>
            <header className="w-100 border-bottom">
                <div className="container-fluid position-relative d-flex align-items-center py-1">
                    <NavLink to="/">
                        <img className="main-logo header-item" src="logoipsum-242.png" alt="logo" />
                    </NavLink>
                    <div className="d-flex position-absolute start-50 translate-middle-x gap-2">
                        <NavLink className="text-muted header-link">Features</NavLink>
                        <NavLink className="text-muted header-link">Examples</NavLink>
                        <NavLink className="text-muted header-link">Documentation</NavLink>
                    </div>
                    {/** Logged In */}
                    <LoggedOutHeader />
                </div>
            </header>
            <Routes>
                <Route path="/" element={<Homepage />} exact />
            </Routes>
            <footer></footer>
        </BrowserRouter>
    );
}