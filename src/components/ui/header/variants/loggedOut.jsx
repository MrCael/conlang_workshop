import React from "react";

/* External Components */
import { Link } from "react-router-dom";

/* Internal Components */
import { Button } from "../../button";
import { InlineWrapper } from "../../inlineWrapper";

export function LoggedOutNav() {
    const centerButtons = [
        { name: "Tools", href: "/tools" },
        { name: "Examples", href: "/examples" },
        { name: "Docs", href: "/docs" },
        { name: "About", href: "/about" }
    ];

    const rightButtons = [
        { name: "Log In", href: "/login", variant: "outline" },
        { name: "Sign Up", href: "/signup", variant: "solid" }
    ];

    return (
        <>
            <InlineWrapper>
                {centerButtons.map((button, index) => (
                    <Button key={index} variant="hover" size="sm" asChild>
                        <Link to={button.href}>
                            {button.name}
                        </Link>
                    </Button>
                ))}
            </InlineWrapper>
            <InlineWrapper>
                {rightButtons.map((button, index) => (
                    <Button key={index} variant={button.variant} size="sm" asChild>
                        <Link to={button.href}>
                            {button.name}
                        </Link>
                    </Button>
                ))}
            </InlineWrapper>
        </>
    );
}