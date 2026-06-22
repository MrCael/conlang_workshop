import React from "react";

/* External Constants */
import { CSS } from "@dnd-kit/utilities";

/* External Functions */
import { useSortable } from "@dnd-kit/sortable";

export function SortableItem({ id, children }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.75 : 1
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            {children}
        </div>
    );
}