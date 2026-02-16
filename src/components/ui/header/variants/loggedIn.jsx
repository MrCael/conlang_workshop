import React from "react";

/* External Components */
import { Bell, BellDot, CircleUserRound } from "lucide-react";
import { Link } from "react-router-dom";

/* Internal Components */
import { Button } from "../../button";
import { Icon as IconButton } from "../../icon";
import { InlineWrapper } from "../../inlineWrapper";
import { InputBox } from "../../input";

export function LoggedInNav() {
    const buttons = [
        { name: "Dashboard", href: "/dashboard" },
        { name: "My Languages", href: "/user/languages" },
        { name: "Community", href: "/community" },
        { name: "Docs", href: "/docs" }
    ];

    const icons = [
        { Source: BellDot, sourceClass: "show-notifications" },
        { Source: CircleUserRound, sourceClass: "" }
    ];

    return (
        <>
            <InlineWrapper>
                {buttons.map((button, index) => (
                    <Button key={index} variant="hover" size="sm" asChild>
                        <Link to={button.href}>
                            {button.name}
                        </Link>
                    </Button>
                ))}
            </InlineWrapper>
            <InlineWrapper className="items-center">
                {icons.map((icon, index) => (
                    <IconButton key={index} Source={icon.Source} sourceClass={icon.sourceClass} />
                ))}
            </InlineWrapper>
        </>
    );
}