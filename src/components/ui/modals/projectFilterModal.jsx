import React from "react";

/* External Functions */
import { useState } from "react";

/* Internal Constants */
import { projectTypes } from "../../../functions/utils";

/* Internal Functions */
import { useOnKeyPressed } from "../../../functions/hooks";

/* Internal Components */
import { Modal } from "./modal";
import { Card } from "../card";
import { Select } from "../input/select";

export function ProjectFilterModal({ isOpen, filters, setFilters, setIsModalOpen }) {
    const [typeId, setTypeId] = useState(filters.typeId);

    const closeModal = () => {
        setTypeId(filters.typeId);
        setIsModalOpen(false);
    };

    const applyFilters = () => {
        setFilters({ ...filters, typeId });
        setIsModalOpen(false);
    };

    const ref = useOnKeyPressed((e) => closeModal(), ["Escape"]);

    return (
        <Modal ref={ref} isOpen={isOpen}>
            <Card variant="form" className="flex flex-col items-start gap-4">
                <p className="font-bold">
                    Filters
                </p>
                <div className="flex flex-col gap-2 w-full">
                    <p>
                        Project Type
                    </p>
                    <Select value={typeId} setValue={setTypeId} options={projectTypes} />
                </div>
                <div className="flex flex-row gap-4 self-center">
                    <button onClick={closeModal} className="border border-violet-400 hover:bg-violet-400 focus:bg-violet-400 text-violet-400 hover:text-slate-50 focus:text-slate-50 rounded-full px-4 py-2 cursor-pointer outline-none transition-colors">
                        Cancel
                    </button>
                    <button onClick={applyFilters} className="bg-violet-400 hover:bg-violet-500 focus:bg-violet-500 text-slate-50 rounded-full px-4 py-2 cursor-pointer outline-none transition-colors">
                        Apply
                    </button>
                </div>
            </Card>
        </Modal>
    );
}

{/* Filters:
    Ancestor Of?
    Child Of?
    Last Edited Date
    Owner
    Deleted
    Visibility
    Shared

    Order By:
    Last Edited Date
    Last Edited User
    Status?
    Visibility
*/}