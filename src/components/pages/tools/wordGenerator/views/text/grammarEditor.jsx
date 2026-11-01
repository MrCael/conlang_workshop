import React from "react"

import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";

import { grammarEditorExtensions } from "./grammarEditorExtensions";

import "./grammarEditor.css";

export function GrammarEditor() {
    const editorRef = useRef(null);

    useEffect(() => {
        const state = EditorState.create({
            doc: "Hello, CodeMirror!",
            extensions: grammarEditorExtensions,
        });

        const view = new EditorView({
            state,
            parent: editorRef.current,
        });

        return () => {
            view.destroy();
        };
    }, []);

    return (
        <div className="flex-1 min-h-0 min-w-0 relative rounded-4xl bg-slate-50 overflow-hidden">
            <div ref={editorRef} className="w-full h-full" />
        </div>
    );
}