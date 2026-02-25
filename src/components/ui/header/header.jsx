import React from "react";

/* Internal Classes */
import { AuthState } from "../../../authState";

/* Internal Components */
import { Link as HeaderLink } from "../links/header";
import { LoggedOutNav } from "./variants/loggedOut";
import { LoggedInNav } from "./variants/loggedIn";

export function Header({ authState, onLogout }) {
    const NavLinks = authState === AuthState.Authenticated ? LoggedInNav : LoggedOutNav;

    return (
        <header className="flex items-center justify-between px-4 py-2 border-b border-slate-300 bg-slate-200">
            <HeaderLink to="/" color="black" size="lg">
                Conlang Workshop
            </HeaderLink>
            <NavLinks onLogout={onLogout} />
        </header>
    );
}