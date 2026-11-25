import React from "react"

/* External Imports */
import { useEffect, useRef, useState, useMemo } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";

/* Internal Imports */
import { grammarEditorExtensions } from "./grammarEditorExtensions";
import { wordGeneratorInterpreter } from "../../../../../../interpreters/wordGeneratorInterpreter";
import "./grammarEditor.css";

export function GrammarEditor({ setActiveState, setActiveText, setHasUnsavedChanges }) {
    /* I think I want a better way to store drafts */
    const [draft, setDraft] = useState(() => localStorage.getItem("wordGeneratorDraft") ?? "Phonemes:\n\nClasses:\n\nSyllables:\n\nWords:\n\nRules:\n");
    const [diagnostics, setDiagnostics] = useState([]);

    const editorRef = useRef(null);
    const timeoutRef = useRef(null);
    const viewRef = useRef(null);

    const onDraftChange = useMemo(() => {
        return (text) => {
            setDraft(text);
            clearTimeout(timeoutRef.current);
            setHasUnsavedChanges(true);

            timeoutRef.current = setTimeout(() => {
                localStorage.setItem("wordGeneratorDraft", text);
            }, 500);
        };
    }, [timeoutRef.current]);

    const onSave = useMemo(() => {
        return (text) => {
            setDraft(text);
            setActiveState(wordGeneratorInterpreter(text).state);
            setActiveText(text);
            setHasUnsavedChanges(false);
        };
    }, [setActiveState, setActiveText, setHasUnsavedChanges]);

    useEffect(() => {
        const state = EditorState.create({
            doc: draft,
            extensions: [
                keymap.of([
                    {
                        key: "Mod-s",
                        run: (view) => {
                            onSave(view.state.doc.toString());
                            return true;
                        }
                    }
                ]),
                EditorView.updateListener.of((update) => {
                    if (update.docChanged) onDraftChange(update.state.doc.toString());
                }),
                ...grammarEditorExtensions
            ]
        });

        const view = new EditorView({
            state,
            parent: editorRef.current,
        });

        viewRef.current = view;

        return () => {
            view.destroy();
            viewRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (!viewRef.current) return;

        viewRef.current.dispatch({
            effects: setDiagnostics(viewRef.current.state, diagnostics)
        });
    }, [diagnostics]);

    return (
        <div className="flex-1 min-h-0 min-w-0 relative rounded-4xl bg-slate-50 overflow-hidden">
            <div ref={editorRef} className="w-full h-full" />
        </div>
    );
}