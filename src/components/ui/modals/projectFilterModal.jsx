import React from "react";

/* Internal Components */
import { Modal } from "./modal";
import { ProjectFilterForm } from "./forms/projectFilterForm";

export function ProjectFilterModal({ filters, setFilters, children }) {
    return (
        <Modal
            triggerRenderer={(openModal) => (
                children(openModal)
            )}
            contentRenderer={(closeModal) => (
                <ProjectFilterForm
                    closeModal={closeModal}
                    filters={filters}
                    setFilters={setFilters}
                />
            )}
        />
    );
}