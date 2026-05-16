import React from "react";

/* External Functions */
import { forwardRef, useEffect } from "react";

/* External Components */
import * as RadixSelect from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";

/* Internal Components */
import { Modal } from "../modals/modal";
import { Card } from "../card";

export const GroupSelect = forwardRef(({ value, setValue, groups = [], placeholder = "Select an option", autoFocus = false }, ref) => {
    useEffect(() => {
        const frameId = requestAnimationFrame(() => {
            if (autoFocus) ref.current.focus();
        });

        return () => cancelAnimationFrame(frameId);
    });

    return (
        <RadixSelect.Root value={value} onValueChange={setValue}>
            <RadixSelect.Trigger ref={ref} className="flex items-center justify-between w-full rounded-2xl border border-slate-300 px-3 py-2 text-sm text-slate-800 transition-colors duration-200 hover:border-violet-400 outline-none focus:border-violet-400 data-[state=open]:border-violet-400 hover:cursor-pointer">
                <RadixSelect.Value placeholder={placeholder} />
                <RadixSelect.Icon>
                    <ChevronDown className="h-4 w-4" />
                </RadixSelect.Icon>
            </RadixSelect.Trigger>
            <RadixSelect.Portal>
                <RadixSelect.Content position="popper" sideOffset={3} onCloseAutoFocus={(e) => e.preventDefault()} className="w-(--radix-select-trigger-width) overflow-hidden rounded-2xl border border-slate-300 bg-slate-50 p-1 animate-in fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out">
                    <RadixSelect.Viewport className="flex flex-col gap-1">
                        {groups.map((group, index) => (
                            <RadixSelect.Group key={index}>
                                <RadixSelect.Label className="px-3 py-1 text-xs text-slate-500">
                                    {group.label}
                                </RadixSelect.Label>
                                {group.options.map((option, index) => (
                                    <RadixSelect.Item key={index} value={option.value} className="relative flex cursor-pointer select-none items-center rounded-xl ml-2 px-3 py-2 text-sm text-slate-800 outline-none transition-colors duration-200 data-highlighted:bg-violet-100 data-[state=checked]:bg-violet-100">
                                        <RadixSelect.ItemText>
                                            {option.label}
                                        </RadixSelect.ItemText>
                                        <RadixSelect.ItemIndicator className="ml-auto">
                                            <Check className="h-4 w-4" />
                                        </RadixSelect.ItemIndicator>
                                    </RadixSelect.Item>
                                ))}
                            </RadixSelect.Group>
                        ))}
                    </RadixSelect.Viewport>
                </RadixSelect.Content>
            </RadixSelect.Portal>
        </RadixSelect.Root>
    );
});