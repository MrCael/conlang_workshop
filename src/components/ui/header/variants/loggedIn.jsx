import React from "react";

/* External Functions */
import { useRef, useState } from "react";

/* External Components */
import { Bell, BellDot, CircleUserRound, CircleX, LogOut } from "lucide-react";
import { Link } from "react-router-dom";

/* Internal Functions */
import { useOnClickOutside } from "../../../../functions/useOnClickOutside";
import { logout as logoutApi } from "../../../../api/auth";

/* Internal Components */
import { Icon as IconButton } from "../../icon";
import { InlineWrapper } from "../../inlineWrapper";
import { InputBox } from "../../input";
import { PopoverMenu } from "../../popoverMenu";
import { Link as HeaderLink } from "../../links/header";
import { UnreadDot } from "../../unreadDot";

function Notification({ message, timestamp, isRead, ...props}) {
    return (
        <div className="group flex flex-row h-13.75 hover:bg-slate-200 items-center rounded-full px-2 py-1 gap-1" {...props}>
            <div className="flex flex-row gap-1 items-center">
                <UnreadDot isActive={!isRead} />
                <CircleUserRound size={30} strokeWidth={1.75} />
            </div>
            <div className="leading-none">
                <p>
                    {message}
                </p>
                <p className="text-slate-500">
                    {timestamp}
                </p>
            </div>
        </div>
    );
}

function NotificationMenu({ notifications }) {
    return (
        <div className="flex flex-col gap-1">
            <p>
                Notifications
            </p>
            <div className="flex flex-col gap-2">
                <div className="flex flex-col border-b border-t border-slate-300 py-2 gap-2 w-70 text-wrap">
                    {notifications.map((notification, index) => (
                        <Notification key={index} message={notification.message} timestamp={notification.timestamp} isRead={notification.isRead} />
                    ))}
                </div>
                <div className="flex flex-col gap-1">
                    <HeaderLink color="onSlate" size="sm" className="font-normal">
                        View All Notifications
                    </HeaderLink>
                    <HeaderLink color="onSlate" size="sm" className="font-normal">
                        Mark all as Read
                    </HeaderLink>
                </div>
            </div>
        </div>
    );
}

function UserMenu({ onLogout }) {
    const links = [
        "Profile",
        "My Languages",
        "Account Settings"
    ];

    async function logout() {
        await logoutApi();
        onLogout();
    }

    return (
        <div className="flex flex-col gap-1">
            <div className="flex flex-row items-center gap-1 w-auto text-md">
                <CircleUserRound size={30} strokeWidth={1.75} />
                <div className="flex flex-col leading-none">
                    <p>Biblaridion</p>
                    <p className="text-slate-400">biblaridion123</p>
                </div>
            </div>
            <p className="text-sm bg-slate-200 rounded-full px-2 w-fit">
                Badge
            </p>
            <hr className="border-slate-300" />
            {links.map((link, index) => (
                <HeaderLink key={index} color="onSlate" size="sm" className="font-normal">
                    {link}
                </HeaderLink>
            ))}
            <hr className="border-slate-300" />
            <Link to="/" onClick={logout} className="flex flex-row items-center gap-1 rounded-full bg-violet-400 text-white hover:bg-violet-500 w-fit px-2 py-1 cursor-pointer mt-1">
                <p>Logout</p>
                <LogOut size={15} className="relative top-px" />
            </Link>
        </div>
    );
}

function Popover({ Source, sourceClass, state, setState, children, ...props }) {
    const ref = useOnClickOutside(() => {
        setState(false);
    });

    return (
        <div className="relative" {...props}>
            <IconButton ref={ref} Source={Source} sourceClass={sourceClass} size={30} strokeWidth={1.75} onClick={() => setState(!state)} />
            <PopoverMenu state={state} onClick={(e) => e.stopPropagation()}>
                {children}
            </PopoverMenu>
        </div>
    );
}

export function LoggedInNav({ onLogout }) {
    const [notificationsShown, setNotificationsShown] = useState(false);
    const [userMenuShown, setUserMenuShown] = useState(false);

    const searchRef = useRef(null);

    const notifications = [
        {
            actor: "Abigail",
            message: "Abigail commented on Taqva-miir",
            timestamp: "5 minutes ago",
            isRead: false
        },
        {
            actor: "Cael",
            message: "Cael mentioned you in [article name]",
            timestamp: "10 hours ago",
            isRead: false
        },
        {
            actor: "Artifexian",
            message: "Artifexian edited Ilothwi",
            timestamp: "Yesterday",
            isRead: true
        },
        {
            actor: "Agma Schwa",
            message: "Agma Schwa invited you to collaborate on Arodjun",
            timestamp: "2 days ago",
            isRead: true
        }
    ];

    const [haveUnread, setHaveUnread] = useState(notifications.some(notification => notification.isRead == false));

    const icons = [
        {
            Source: haveUnread ? BellDot : Bell,
            sourceClass: haveUnread ? "show-notifications" : "",
            menu: {
                state: notificationsShown,
                setState: setNotificationsShown,
                content: <NotificationMenu notifications={notifications} />
            }
        },
        {
            Source: CircleUserRound,
            sourceClass: "",
            menu: {
                state: userMenuShown,
                setState: setUserMenuShown,
                content: <UserMenu onLogout={onLogout} />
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