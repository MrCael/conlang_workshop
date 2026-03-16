/* External Functions */
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useEffect } from "react";

/* External Components */
import { ChevronLeft, LayoutDashboard, Languages, Anvil, BookOpenText, LibraryBig, Earth, Settings, Sparkle, BellDot, Bell, CircleUserRound, Plus } from "lucide-react";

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
            notifications: haveUnread,
            size: 30,
            popoverShown: notificationsShown,
            setPopoverShown: setNotificationsShown,
            content: notificationMenu
        },
        {
            Source: CircleUserRound,
            size: 30,
            popoverShown: userMenuShown,
            setPopoverShown: setUserMenuShown,
            content: userMenu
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

/*
    This constant holds all placeholder language data for the language display page
*/
export const languages = [
    {
        name: "Taqva-miir",
        description: "A language created for Biblaridion's Conlang Case Study YouTube series",
        progressData: {
            phonemes: 25,
            words: 137,
            soundChanges: 105,
            stages: 3,
            progress: 45
        },
        collaborators: [],
        lastEditedTime: "Today",
        lastEditedUser: "Biblaridion",
        createdDate: "Nov. 4, 2019",
        createdUser: "Biblaridion"
    },
    {
        name: "Ilothwi",
        description: "A language created for Biblaridion's conworld The Refugium",
        progressData: {
            phonemes: 25,
            words: 137,
            soundChanges: 105,
            stages: 3,
            progress: 45
        },
        collaborators: ["Artifexian"],
        lastEditedTime: "Today",
        lastEditedUser: "Biblaridion",
        createdDate: "Jun. 9, 2020",
        createdUser: "Biblaridion"
    },
    {
        name: "Nekachti",
        description: "A language created for Biblaridion's conworld The Refugium",
        progressData: {
            phonemes: 25,
            words: 137,
            soundChanges: 105,
            stages: 3,
            progress: 45
        },
        collaborators: ["Agma Schwa", "Artifexian", "MrCael"],
        lastEditedTime: "Today",
        lastEditedUser: "Biblaridion",
        createdDate: "May 31, 2019",
        createdUser: "Biblaridion"
    },
    {
        name: "Edun",
        description: "A language created for Biblaridion's conworld The Refugium",
        progressData: {
            phonemes: 25,
            words: 137,
            soundChanges: 105,
            stages: 3,
            progress: 45
        },
        collaborators: [],
        lastEditedTime: "Today",
        lastEditedUser: "Biblaridion",
        createdDate: "Nov. 30, 2019",
        createdUser: "Biblaridion"
    }
];

/*
    This constant holds all placeholder ecosystem data for main dashboard cards
*/
export const ecosystems = [
    {
        name: "The Refugium",
        families: 2,
        languages: 12,
        collaborators: [
            { Source: CircleUserRound },
            { Source: CircleUserRound }
        ],
        lastEditedTimestamp: "Today",
        lastEditedUser: "Biblaridion"
    },
    {
        name: "Project Hermes",
        families: 2,
        languages: 3,
        collaborators: [],
        lastEditedTimestamp: "2 days ago",
        lastEditedUser: "Biblaridion"
    }
];

/*
    This constant holds all placeholder quick Links for the main dashboard
*/
export const quickLinks = [
    {
        title: "Create New Ecosystem",
        Source: Plus
    },
    {
        title: "Create New Family",
        Source: Plus
    },
    {
        title: "Create New Language",
        Source: Plus
    },
];

/*
    This constant holds all option links for options popovers
*/
export const options = [
    "Open", /* I need to find better words for these first two links so the uses are clear */
    "View",
    "Duplicate",
    "Share",
    "Delete"
];