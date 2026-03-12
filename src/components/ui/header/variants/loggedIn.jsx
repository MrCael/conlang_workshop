import React from "react";

/* External Functions */
import { useRef, useState } from "react";

/* External Components */
import { Bell, BellDot, CircleUserRound, CircleX, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

/* Internal Functions */
import { useAuth } from "../../../../functions/hooks";

/* Internal Components */
import { Icon as IconButton } from "../../icon";
import { InlineWrapper } from "../../inlineWrapper";
import { InputBox } from "../../input";
import { PopoverButton } from "../../popoverButton";
import { UnreadDot } from "../../unreadDot";
import { Link as UILink } from "../../link";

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
    const actions = [
        "View All Notfications",
        "Mark all as Read"
    ];

    return (
        <div className="flex flex-col gap-1">
            <p>Notifications</p>
            <div className="flex flex-col gap-2">
                <div className="flex flex-col border-b border-t border-slate-300 py-2 gap-2 w-70 text-wrap">
                    {notifications.map((notification, index) => (
                        <Notification key={index} message={notification.message} timestamp={notification.timestamp} isRead={notification.isRead} />
                    ))}
                </div>
                <div className="flex flex-col gap-1">
                    {actions.map((actionText, index) => (
                        <UILink key={index} variant="header" color="slate" className="font-normal" asChild>
                            <p>{actionText}</p>
                        </UILink>
                    ))}
                </div>
            </div>
        </div>
    );
}

function UserMenu() {
    const { userSession, logout } = useAuth();
    const navigate = useNavigate();

    const links = [
        "Profile",
        "My Languages",
        "Account Settings"
    ];

    function onLogout() {
        logout();
        navigate("/");
    }

    return (
        <div className="flex flex-col gap-1">
            <div className="flex flex-row items-center gap-1 w-auto text-md">
                <CircleUserRound size={30} strokeWidth={1.75} />
                <div className="flex flex-col leading-none">
                    <p>{userSession.user.username}</p>
                    <p className="text-slate-400">{userSession.user.role}</p>
                </div>
            </div>
            <p className="text-sm bg-slate-200 rounded-full px-2 w-fit">
                Badge
            </p>
            <hr className="border-slate-300" />
            {links.map((linkText, index) => (
                <UILink key={index} variant="header" color="slate" className="font-normal" asChild>
                    <p>{linkText}</p>
                </UILink>
            ))}
            <hr className="border-slate-300" />
            <button onClick={onLogout} className="flex flex-row items-center gap-1 rounded-full bg-violet-400 text-white hover:bg-violet-500 focus:bg-violet-500 w-fit px-2 py-1 cursor-pointer outline-none mt-1">
                <p>Logout</p>
                <LogOut size={15} className="relative top-px" />
            </button>
        </div>
    );
}

export function LoggedInNav() {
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

    const popovers = [
        {
            Icon: haveUnread ? BellDot : Bell,
            sourceClass: haveUnread ? "show-notifications" : "",
            menu: {
                shown: notificationsShown,
                setShown: setNotificationsShown,
                content: <NotificationMenu notifications={notifications} />
            }
        },
        {
            Icon: CircleUserRound,
            sourceClass: "",
            menu: {
                shown: userMenuShown,
                setShown: setUserMenuShown,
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
                {popovers.map((data, index) => (
                    <PopoverButton key={index} data={data} />
                ))}
            </InlineWrapper>
        </>
    );
}