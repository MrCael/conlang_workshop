import React from "react";

/* External Functions */
import { forwardRef, useEffect } from "react";

/* External Components */
import * as RadixSelect from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";

/* Internal Components */
import { Modal } from "../modals/modal";
import { Card } from "../card";

export const GroupSelect = forwardRef(({ value, setValue, groups = {}, placeholder = "Select an option", autoFocus = false, manualDisabled = false }, ref) => {
    const disabled = manualDisabled || Object.keys(groups).length === 0;

    if (disabled) placeholder = "No options available";

    useEffect(() => {
        const frameId = requestAnimationFrame(() => {
            if (autoFocus) ref.current.focus();
        });

        return () => cancelAnimationFrame(frameId);
    });

    return (
        <RadixSelect.Root value={String(value) ?? ""} onValueChange={setValue} disabled={disabled}>
            <RadixSelect.Trigger ref={ref} className="flex items-center justify-between w-full rounded-2xl border border-slate-300 px-3 py-2 text-sm text-slate-800 transition-colors duration-200 enabled:hover:border-violet-400 outline-none enabled:focus:border-violet-400 data-[state=open]:border-violet-400 enabled:hover:cursor-pointer disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400">
                <RadixSelect.Value placeholder={placeholder} />
                {!disabled && (
                    <RadixSelect.Icon>
                        <ChevronDown className="h-4 w-4" />
                    </RadixSelect.Icon>
                )}
            </RadixSelect.Trigger>
            <RadixSelect.Portal>
                <RadixSelect.Content position="popper" sideOffset={3} onCloseAutoFocus={(e) => e.preventDefault()} className="w-(--radix-select-trigger-width) overflow-hidden rounded-2xl border border-slate-300 bg-slate-50 p-1 animate-in fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out">
                    <RadixSelect.Viewport className="max-h-70 overflow-y-auto">
                        {Object.entries(groups).map(([label, options], index) => (
                            <RadixSelect.Group key={index} className="flex flex-col gap-1">
                                <RadixSelect.Label className="px-2 py-1 text-xs font-semibold text-slate-500">
                                    {label}
                                </RadixSelect.Label>
                                {options.map((option, index) => (
                                    <RadixSelect.Item key={index} value={option.value} style={{ marginLeft: `${12 + option.depth * 12}px` }} className="relative flex cursor-pointer select-none items-center rounded-xl px-3 py-2 text-sm text-slate-800 outline-none transition-colors duration-200 data-highlighted:bg-violet-100 data-[state=checked]:bg-violet-100">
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