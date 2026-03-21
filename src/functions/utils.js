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
    This constant holds all option links for options popovers
*/
export const options = [
    "View",
    "Duplicate",
    "Share",
    "Delete"
];

/*
    This constant holds one paragraph of Lorem Ipsum text
*/
export const oneParaFiller = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla pretium augue ut enim posuere rutrum. Proin fermentum in nisl sed consequat. Mauris dolor risus, molestie id aliquet sit amet, rutrum sed sem. Praesent imperdiet accumsan tempor. Praesent ullamcorper felis dui, suscipit condimentum est consequat sed. Proin sollicitudin dolor at est condimentum, vel luctus neque finibus. Mauris nulla ex, sagittis id ullamcorper id, vestibulum et felis. Fusce facilisis mi sapien, a efficitur enim ullamcorper nec. Quisque magna risus, ornare sed varius vel, luctus id sapien. Nulla in mollis tellus, quis tempus mauris. Fusce elementum, metus a vestibulum iaculis, sem lacus finibus velit, a molestie lacus ligula eget urna. Fusce dapibus varius ex, ac porttitor neque dapibus ut. Pellentesque condimentum condimentum molestie. Donec imperdiet lacinia velit, a dignissim sem varius vitae. Pellentesque vulputate, mauris et dignissim tempor, nunc augue consequat nisl, at efficitur arcu arcu eget mauris.";

/*
    This function shortens text by a given length
*/
export function shortenText(text, length) {
    return `${text.slice(0, length)}...`;
}

/*
    This function scrolls a child that is being edited to the top of it's parent when editing is initiated
*/
export function setPositionToParentTop(parentRef, childRef) {
    parentRef.current.scrollTop = childRef.current.offsetTop - parentRef.current.offsetTop;
}

/*
    This function stops event propagation only if this function is attached to was clicked
    This allows a child to stop event propogation, while allowing a grandchild to pass events through
*/
export function stopPropagationOnCurrent(e) {
    if (e.target === e.currentTarget) e.stopPropagation();
}