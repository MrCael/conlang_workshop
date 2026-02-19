import React from "react";

/* External Functions */
import { useRef, useState } from "react";
import { motion } from "framer-motion";

/* External Components */
import { Bell, BellDot, CircleUserRound } from "lucide-react";
import { CircleX } from "lucide-react";

/* Internal Components */
import { Icon as IconButton } from "../../icon";
import { InlineWrapper } from "../../inlineWrapper";
import { InputBox } from "../../input";

export function LoggedInNav() {
    const [notificationsShown, setNotificationsShown] = useState(false);
    const [userMenuShown, setUserMenuShown] = useState(false);

    const setters = [setNotificationsShown, setUserMenuShown];

    const searchRef = useRef(null);

    const icons = [
        {
            Source: BellDot,
            sourceClass: "show-notifications",
            menu: {
                state: notificationsShown,
                setter: setNotificationsShown,
                content: <>Notifications</>
            }
        },
        {
            Source: CircleUserRound,
            sourceClass: "",
            menu: {
                state: userMenuShown,
                setter: setUserMenuShown,
                content: <>User Menu</>
            }
        }
    ];

    /*
        This function ensures that only one of the two possible popover menus are open at a time
    */
    function setState(setter, state) {
        if (state == true) {
            for (const func of setters) {
                if (func !== setter) {
                    func(false);
                }
            }
        }

        setter(state);
    }

    function ClearSearch() {
        return <IconButton Source={CircleX} onClick={() => { searchRef.current.value = ""; searchRef.current.focus(); }} />;
    }

    return (
        <>
            <InputBox ref={searchRef} type="text" placeholder="Search Your Languages..." className="mx-2 mt-2" width={225} CondIcon={ClearSearch} />
            <InlineWrapper className="items-center">
                {icons.map((icon, index) => (
                    <div key={index} className="relative">
                        <IconButton Source={icon.Source} sourceClass={icon.sourceClass} size={30} strokeWidth={1.75} onClick={() => setState(icon.menu.setter, !icon.menu.state)} />
                        <motion.div
                            className="absolute top-[88%] right-1.5 rounded-full bg-slate-50 border border-slate-200 px-2 py-1 whitespace-nowrap overflow-hidden"
                            initial={false}
                            animate={{
                                height: icon.menu.state ? "auto" : 0,
                                opacity: icon.menu.state ? 1 : 0
                            }}
                            transition={{ duration: 0.1 }}
                        >
                            {icon.menu.content}
                        </motion.div>
                    </div>
                ))}
            </InlineWrapper>
        </>
    );
}