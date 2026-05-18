/* External Functions */
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useEffect } from "react";

/* External Components */
import { PanelLeft, TextAlignJustify, Languages, Anvil, BookOpenText, LibraryBig, Earth, Settings, Sparkle, BellDot, Bell, CircleUserRound, Plus } from "lucide-react";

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
            title: "Menu",
            onClick: () => setIsCollapsed(!isCollapsed),
            Source: PanelLeft,
        },
        {
            title: "Projects",
            onClick: () => navigate("/projects"),
            Source: TextAlignJustify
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
            title: "Editor",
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
    This function shortens text by a given length
*/
export function shortenText(text, length) {
    if (text.length <= length) return text;

    return `${text.slice(0, length)}...`;
}

/*
    This function scrolls a child that is being edited to the top of it's parent when editing is initiated
*/
export function setPositionToParentTop(parentRef, childRef) {
    parentRef.current.scrollTop = childRef.current.offsetTop - parentRef.current.offsetTop - 8;
}

/*
    This function stops event propagation only if this function is attached to was clicked
    This allows a child to stop event propogation, while allowing a grandchild to pass events through
*/
export function stopPropagationOnCurrent(e) {
    if (e.target === e.currentTarget) e.stopPropagation();
}

/*
    This function calls and endpoint with a specified method and body content.
    In the case of a get method, the body param is a default object with an empty params attribute.

    If the request succeedes, it returns the response.
    If the reqeust doesn't succeed, it catches the error and returns the response attached to the error (this is necessary because I'm using axios).
*/
export async function callEndpoint(method, endpoint, body = { params: {} }) {
    try {
        const response = await method(endpoint, body);
        return response;
    } catch (err) {
        return err.response;
    }
}

/* This function takes in a date object and returns a string relating that date to the current date */
export function toRelativeDateString(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / (1000 * 60));
    if (minutes <= 3) return "Just Now";
    else if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours === 1) return "1 hour ago";
    else if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 1) return "Yesterday";
    else if (days < 7) return `${days} days ago`;

    const weeks = Math.floor(diff / (1000 * 60 * 60 * 24 * 7));
    if (weeks === 1) return "1 week ago";
    else if (weeks < 4) return `${weeks} weeks ago`;

    const months =  now.getMonth() - date.getMonth() + (12 * (now.getFullYear() - date.getFullYear()));
    if (months === 1) return "1 month ago";
    else if (months < 12) return `${months} months ago`;

    const years = now.getFullYear() - date.getFullYear();
    if (years === 1) return "1 year ago";
    else if (years > 1) return `${years} years ago`;
    else return `on ${date.toLocaleDateString()}`;
}

/* This function takes in a snake case position string and a rect object and returns the correct style offset for a popover */
export function getPopoverPositionOffsets(position, rect) {
    if (position === "top_left_top_right") return { top: rect.top, left: rect.right + 8 };
    else if (position === "top_left_bottom_right") return { top: rect.bottom, left: rect.right };
    else if (position === "top_left_bottom_left") return { top: rect.bottom + 8, left: rect.left };
    else if (position === "top_right_bottom_right") return { top: rect.bottom + 8, left: rect.right, transform: "translate(-100%)" };
    else if (position === "top_right_bottom_left") return { top: rect.bottom, left: rect.left, transform: "translateX(-100%)" };
    else if (position === "top_right_top_left") return { top: rect.top, left: rect.left - 8, transform: "translateX(-100%)" };
    else if (position === "bottom_right_bottom_left") return { top: rect.bottom, left: rect.left - 8, transform: "translate(-100%, -100%)"};
    else if (position === "bottom_right_top_left") return { top: rect.top, left: rect.left, transform: "translate(-100%, -100%)" };
    else if (position === "bottom_right_top_right") return { top: rect.top - 8, left: rect.right, transform: "translate(-100%, -100%)"};
    else if (position === "bottom_left_top_left") return { top: rect.top - 8, left: rect.left, transform: "translateY(-100%)"};
    else if (position === "bottom_left_top_right") return { top: rect.top, left: rect.right, transform: "translateY(-100%)" };
    else if (position === "bottom_left_bottom_right") return { top: rect.bottom, left: rect.right + 8, transform: "translateY(-100%)"};
}

/* This function extends the height of a text area when the text inside reaches the bottom */
export function extendTextBox(e) {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
}

/* This function returns all project types for dropdowns, and returns a shortened list if the forFilter param is true */
export function getProjectTypes(forFilter = false) {
     if (forFilter) return [
        { value: 1, label: "Ecosystem" },
        { value: 2, label: "Family" },
        { value: 3, label: "Language" },
        { value: 4, label: "Dialect" },
        { value: 5, label: "All" }
    ];
    else return [
        { value: 1, label: "Ecosystem" },
        { value: 2, label: "Family" },
        { value: 3, label: "Language" },
        { value: 4, label: "Dialect" }
    ];
}

/* This function returns all visibility types for dropdowns, and returns a shortened list  if the forFilter param is true */
export function getVisibilityTypes(forFilter = false) {
    if (forFilter) return [
        { value: 1, label: "Private" },
        { value: 2, label: "Invite Only" },
        { value: 3, label: "Public" },
        { value: 4, label: "Unlisted" },
        { value: 5, label: "All" }
    ];
    else return [
        { value: 1, label: "Private" },
        { value: 2, label: "Invite Only" },
        { value: 3, label: "Public" },
        { value: 4, label: "Unlisted" }
    ];
}