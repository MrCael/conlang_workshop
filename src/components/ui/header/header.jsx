import React from "react";

/* Internal Functions */
import { useAuth } from "../../../functions/hooks";

/* Internal Components */
import { Link as UILink } from "../link";
import { LoggedOutNav } from "./variants/loggedOut";
import { LoggedInNav } from "./variants/loggedIn";

export function Header() {
    const { userSession } = useAuth();

    return (
        <header className="flex items-center justify-between px-4 py-2 border-b border-slate-300 bg-slate-200">
            <UILink to="/" variant="header" color="dull" size="lg">
                Conlang Workshop
            </UILink>
            {/* I don't know how much I really like this structure. I want to revisit the header layout and revise it at some point */}
            {userSession.user === null ? <LoggedOutNav /> : <LoggedInNav />}
        </header>
    );
}