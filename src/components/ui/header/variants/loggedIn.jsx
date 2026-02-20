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

    function UserMenu() { // Possibly give this function a "root" level div that controls styles inside the popover, and let the motion div control the motion and bg/border styles
        return (
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1 w-auto text-md">
                    <CircleUserRound size={20} />
                    <p>Biblaridion</p>
                </div>
                <p>biblaridion123</p>
                <p>Membership Badge</p>
                <hr className="border-slate-300" />
                <p>Profile</p>
                <p>My Languages</p>
                <p>Account Settings</p>
                <hr className="border-slate-300" />
                <p>Logout</p>
            </div>
        );
    }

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
                content: <UserMenu />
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