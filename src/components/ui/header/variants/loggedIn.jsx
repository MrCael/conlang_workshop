import React from "react";

/* External Functions */
import { useRef } from "react";

/* External Components */
import { Bell, BellDot, CircleUserRound } from "lucide-react";
import { CircleX } from "lucide-react";

/* Internal Components */
import { Icon as IconButton } from "../../icon";
import { InlineWrapper } from "../../inlineWrapper";
import { InputBox } from "../../input";

export function LoggedInNav() {
    const searchRef = useRef(null);

    const icons = [
        { Source: BellDot, sourceClass: "show-notifications" },
        { Source: CircleUserRound, sourceClass: "" }
    ];

    function ClearSearch() {
        return <IconButton Source={CircleX} onClick={() => { searchRef.current.value = ""; searchRef.current.focus(); }} />;
    }

    return (
        <>
            <InputBox ref={searchRef} type="text" placeholder="Search Your Languages..." className="mx-2 mt-2" width={225} CondIcon={ClearSearch} />
            <InlineWrapper className="items-center">
                {icons.map((icon, index) => (
                    <IconButton key={index} Source={icon.Source} sourceClass={icon.sourceClass} />
                ))}
            </InlineWrapper>
        </>
    );
}