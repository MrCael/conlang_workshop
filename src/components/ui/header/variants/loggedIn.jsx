import React from "react";

/* External Functions */
import { useRef, useState } from "react";

/* External Components */
import { Bell, BellDot, CircleUserRound } from "lucide-react";
import { CircleX } from "lucide-react";

/* Internal Functions */
import { useOnClickOutside } from "../../../../functions/useOnClickOutside";

/* Internal Components */
import { Icon as IconButton } from "../../icon";
import { InlineWrapper } from "../../inlineWrapper";
import { InputBox } from "../../input";
import { PopoverMenu } from "../../popoverMenu";

function Popover({ Source, sourceClass, state, setState, children, ...props }) {
    const ref = useOnClickOutside(() => {
        setState(false);
    });

    return (
        <div className="relative" {...props}>
            <IconButton ref={ref} Source={Source} sourceClass={sourceClass} size={30} strokeWidth={1.75} onClick={() => setState(!state)} />
            <PopoverMenu state={state}>
                {children}
            </PopoverMenu>
        </div>
    );
}

export function LoggedInNav() {
    const [notificationsShown, setNotificationsShown] = useState(false);
    const [userMenuShown, setUserMenuShown] = useState(false);

    const searchRef = useRef(null);

    const icons = [
        {
            Source: BellDot,
            sourceClass: "show-notifications",
            menu: {
                state: notificationsShown,
                setState: setNotificationsShown,
                content: <>Notifications</>
            }
        },
        {
            Source: CircleUserRound,
            sourceClass: "",
            menu: {
                state: userMenuShown,
                setState: setUserMenuShown,
                content: <>User Menu</>
            }
        }
    ];

    function ClearSearchButton() {
        return <IconButton Source={CircleX} onClick={() => { searchRef.current.value = ""; searchRef.current.focus(); }} />;
    }

    return (
        <>
            <InputBox ref={searchRef} type="text" placeholder="Search Your Languages..." className="mx-2 mt-2" width={225} CondIcon={ClearSearchButton} />
            <InlineWrapper className="items-center">
                {icons.map((icon, index) => (
                    <Popover key={index} Source={icon.Source} sourceClass={icon.sourceClass} state={icon.menu.state} setState={icon.menu.setState}>
                        {icon.menu.content}
                    </Popover>
                ))}
            </InlineWrapper>
        </>
    );
}