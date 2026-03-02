import React from "react";

/* Internal Functions */
import { useAuth } from "../../../functions/hooks";

/* Internal Components */
import { Link as HeaderLink } from "../links/header";
import { LoggedOutNav } from "./variants/loggedOut";
import { LoggedInNav } from "./variants/loggedIn";

export function Header() {
    const { userSession } = useAuth();

    /*
        I don't know how much I really like this structure. I want to revisit the header layout and revise it at some point
    */
    const NavLinks = userSession.user === null ? LoggedOutNav : LoggedInNav;

    return (
        <header className="flex items-center justify-between px-4 py-2 border-b border-slate-300 bg-slate-200">
            <HeaderLink to="/" color="black" size="lg">
                Conlang Workshop
            </HeaderLink>
            <NavLinks />
        </header>
    );
}