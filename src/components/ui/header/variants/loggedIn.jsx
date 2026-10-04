import React from "react";

/* External Functions */
import { useRef, useState } from "react";

/* External Components */
import { CircleUserRound, CircleX, LogOut, BellDot, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

/* Internal Constants */
import { notifications } from "../../../../functions/utils";

/* Internal Functions */
import { useUser } from "../../../../functions/hooks";

/* Internal Components */
import { Icon as IconButton } from "../../icon";
import { InputBox } from "../../input/inputBox";
import { Popover } from "../../popover";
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

const actions = [
    "View All Notifications",
    "Mark all as Read"
];

function NotificationMenu({ notifications }) {
    return (
        <div className="flex flex-col gap-1">
            <p>Notifications</p>
            <div className="flex flex-col gap-2">
                <div className="flex flex-col border-y border-slate-300 py-2 gap-2 w-70 text-wrap">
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

const links = [
    "Profile",
    "My Languages",
    "Account Settings"
];

function UserMenu() {
    const { userSession, logout } = useUser();
    const navigate = useNavigate();

    const onLogout = () => {
        logout();
        navigate("/");
    };

    if (!userSession.loading) {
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
                <button onClick={onLogout} className="flex flex-row items-center gap-1 rounded-full bg-violet-400 text-slate-50 hover:bg-violet-500 focus:bg-violet-500 w-fit px-2 py-1 cursor-pointer outline-none mt-1 transition-colors duration-200">
                    <p>Logout</p>
                    <LogOut size={15} className="relative top-px" />
                </button>
            </div>
        );
    }
}

export function LoggedInNav() {
    const [haveUnread, setHaveUnread] = useState(notifications.some((notification) => !notification.isRead));

    const searchRef = useRef(null);

    const clearSearchBar = () => {
        searchRef.current.value = "";
        searchRef.current.focus();
    };

    return (
        <>
            <InputBox
                ref={searchRef}
                type="text"
                placeholder="Search Your Languages..."
                className="mx-2 mt-2"
                width={225}
                endAdornment={
                    <IconButton Source={CircleX} onClick={clearSearchBar} />
                }
            />
            <div className="flex gap-3 items-center">
                {/* Notifications Popover */}
                <Popover
                    Source={haveUnread ? BellDot : Bell}
                    size={30}
                    contentRenderer={() => (<NotificationMenu notifications={notifications} />)}
                    position="topRightBottomRight"
                    isNotifications
                />
                {/* User Menu Popover */}
                <Popover
                    Source={CircleUserRound}
                    size={30}
                    contentRenderer={() => (<UserMenu />)}
                    position="topRightBottomRight"
                />
            </div>
        </>
    );
}