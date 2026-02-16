import React from "react";

/* External Functions */
import { useRef } from "react";

/* External Components */
import { CircleX } from "lucide-react";

/* Internal Components */
import { Icon as IconButton } from "../ui/icon";
import { InputBox } from "../ui/input";

export function Dashboard() {
    const searchRef = useRef(null);

    function ClearSearch() {
        return <IconButton Source={CircleX} onClick={() => { searchRef.current.value = ""; searchRef.current.focus(); }} />;
    }

    return (
        <div className="flex flex-col">
            <InputBox ref={searchRef} type="text" placeholder="Search Your Languages..." className="mx-2 mt-2" width="full" CondIcon={ClearSearch} />
            <div className="flex flex-row">
                <div className="flex flex-col bg-violet-400 w-70 h-150 rounded-4xl m-2"></div>
                <div></div>
            </div>
        </div>
    );
}