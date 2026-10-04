import React from "react";

/* External Functions */
import { useState } from "react";

/* External Components */
import { Check } from "lucide-react";

/* Internal Functions */
import { getProjectTypes, cn, getVisibilityTypes } from "../../../../functions/utils";

/* Internal Components */
import { Card } from "../../card";
import { Select } from "../../input/select";

export function ProjectFilterForm({ closeModal, filters, setFilters }) {
    const [type, setTypeId] = useState(filters.type ?? "");
    const [deleted, setDeleted] = useState(filters.deleted ?? "");
    const [visibility, setVisibility] = useState(filters.visibility ?? "");

    const resetForm = () => {
        setTypeId(filters.type ?? "");
        setDeleted(filters.deleted ?? "");
        setVisibility(filters.visibility ?? "");
    };

    const closeForm = () => {
        closeModal();
        resetForm();
    };

    const applyFilters = () => {
        setFilters({ type, deleted, visibility });
        closeModal();
    };

    return (
        <Card variant="form" className="flex flex-col items-start gap-4 w-100">
            <p className="text-2xl font-semibold">
                Filters
            </p>
            <div className="flex flex-col gap-2 w-full">
                <p>
                    Project Type
                </p>
                <Select value={type} setValue={setTypeId} options={getProjectTypes(true)} />
            </div>
            <div className="flex flex-col gap-2 w-full">
                <p>
                    Visibility
                </p>
                <Select value={visibility} setValue={setVisibility} options={getVisibilityTypes(true)} />
            </div>
            <div onClick={() => setDeleted(!deleted)} className="group flex flex-row gap-2 items-center hover:cursor-pointer">
                <span className={cn("flex items-center justify-center h-5 w-5 rounded-lg transition-colors duration-200", deleted ? "bg-violet-400" : "border border-slate-300 group-hover:border-violet-400 group-focus:border-violet-400")}>
                    {deleted && <Check className="h-4 w-4 text-slate-50" strokeWidth={4} />}
                </span>
                Deleted
            </div>
            <div className="flex flex-row gap-4 self-center">
                <button onClick={closeForm} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 rounded-full px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                    Cancel
                </button>
                <button onClick={applyFilters} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 rounded-full px-4 py-2 cursor-pointer outline-none transition-colors duration-200">
                    Apply
                </button>
            </div>
        </Card>
    );
}

{/* Filters:
    Ancestor Of?
    Child Of?
    Last Edited Date
    Owner
    Shared

    Order By:
    Last Edited Date
    Last Edited User
    Status?
    Visibility
*/}