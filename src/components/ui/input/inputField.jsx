import React from "react";

/* External Functions */
import { forwardRef } from "react";

/* Internal Components */
import { Error } from "../error";
import { InputBox } from "./inputBox";

export const InputField = forwardRef(({ title, subTitle, error, children, ...props }, ref) => {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-col">
                <p>
                    {title}
                </p>
                {subTitle && (
                    <p className="text-slate-500 text-sm">
                        {subTitle}
                    </p>
                )}
            </div>
            <InputBox ref={ref} width={100} className="peer" {...props} />
            <Error message={error} />
            {children}
        </div>
    );
});