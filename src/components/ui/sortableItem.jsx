import React from "react";

/* External Constants */
import { CSS } from "@dnd-kit/utilities";

/* External Functions */
import { useSortable } from "@dnd-kit/sortable";

/* External Components */
import { GripVertical } from "lucide-react";

/* Internal Functions */
import { cn } from "../../functions/utils";

export function SortableItem({ id, className, children }) {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.75 : 1
    };

    /* This flickers if not dragging the bottom list item */
    const cursorStyle = isDragging ? "cursor-grabbing" : "cursor-grab";

    return (
        <div ref={setNodeRef} style={style} className={className} {...attributes}>
            <button ref={setActivatorNodeRef} {...listeners} className={cn("outline-none", cursorStyle)}>
                <GripVertical size={20} />
            </button>
            {children}
        </div>
    );
}