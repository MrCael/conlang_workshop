/* External Functions */
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useEffect } from "react";

/* External Components */
import { ChevronLeft, LayoutDashboard, Languages, Anvil, BookOpenText, LibraryBig, Earth, Settings, Sparkle, BellDot, Bell, CircleUserRound } from "lucide-react";

/* Internal functions */
import { useScroll } from "./hooks";

/*
    This function combines classes including conditional classes, and removes duplicate tailwind classes

    Returns a tailwind class string
*/
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

/*
    This function runs on every page component mount and decides whether or not scrollable content is allowed on that page
*/
export function setAllowScroll(bool) {
    const { setAllowScroll } = useScroll();

    useEffect(() => {
        setAllowScroll(bool);
    }, []);
}

/*
    This function returns all global sidebar items
*/
export function getGlobalSidebarItems(isCollapsed, setIsCollapsed, navigate) {
    return [
        {
            title: "Collapse",
            tooltipTitle: "Extend",
            onClick: () => setIsCollapsed(!isCollapsed),
            Source: ChevronLeft,
            animate: true
        },
        {
            title: "Dashboard",
            onClick: () => navigate("/dashboard"),
            Source: LayoutDashboard
        },
        {
            title: "My Languages",
            onClick: () => navigate("/languages"),
            Source: Languages
        },
        {
            title: "Tools",
            onClick: () => navigate("/tools"),
            Source: Anvil
        },
        {
            title: "Documentation",
            onClick: () => navigate("/docs"),
            Source: BookOpenText
        },
        {
            title: "Resources",
            onClick: () => navigate("/resources"),
            Source: LibraryBig
        },
        {
            title: "Community",
            onClick: () => navigate("/community"),
            Source: Earth
        },
        {
            title: "Configuration",
            onClick: () => navigate("/config"),
            Source: Settings
        },
        {
            title: "Editor*",
            onClick: () => navigate("/editor"),
            Source: Languages
        }
    ];
}

/*
    This function returns all tools sidebar items
*/
export function getToolsSidebarItems(isCollapsed, setIsCollapsed, navigate) {
    return [
        {
            title: "Collapse",
            tooltipTitle: "Extend",
            onClick: () => setIsCollapsed(!isCollapsed),
            Source: ChevronLeft,
            animate: true
        },
        {
            title: "Word Generator",
            onClick: () => {},
            Source: Sparkle
        }
    ];
}

/*
    This function returns all logged in header popover items
*/
export function getHeaderPopoverItems(haveUnread, notificationsShown, setNotificationsShown, notificationMenu, userMenuShown, setUserMenuShown, userMenu) {
    return [
        {
            Source: haveUnread ? BellDot : Bell,
            sourceClass: haveUnread ? "show-notifications" : "",
            menu: {
                shown: notificationsShown,
                setShown: setNotificationsShown,
                content: notificationMenu
            }
        },
        {
            Source: CircleUserRound,
            sourceClass: "",
            menu: {
                shown: userMenuShown,
                setShown: setUserMenuShown,
                content: userMenu
            }
        }
    ];
}

/*
    This constant holds all placeholder notifications
*/
export const notifications = [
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