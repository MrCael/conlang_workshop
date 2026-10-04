import React from "react";

/* Internal Components */
import { Modal } from "./modal";
import { CreateProjectForm } from "./forms/createProjectForm";

export function CreateProjectModal({ createProject, filterType, filterStructure = "", disableTypeSelect = false, disableStructureSelect = false, children }) {
    return (
        <Modal
            triggerRenderer={(openModal) => (
                children(openModal)
            )}
            contentRenderer={(closeModal) => (
                <CreateProjectForm
                    closeModal={closeModal}
                    createProject={createProject}
                    filterType={filterType}
                    filterStructure={filterStructure}
                    disableTypeSelect={disableTypeSelect}
                    disableStructureSelect={disableStructureSelect}
                />
            )}
        />
    );
}