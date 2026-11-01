// View
import { lineNumbers, highlightActiveLine, highlightActiveLineGutter, keymap, drawSelection } from "@codemirror/view";

// Language
import { indentOnInput, bracketMatching, foldGutter, foldKeymap } from "@codemirror/language";

// Commands
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";

import { grammarEditorTheme } from "./grammarEditorTheme";

export const grammarEditorExtensions = [
    // Line numbers
    lineNumbers(),

    // Current line highlighting
    highlightActiveLine(),
    highlightActiveLineGutter(),

    // Selection highlighting
    drawSelection(),

    // Indentation
    indentOnInput(),

    // Bracket matching
    bracketMatching(),

    // Code folding
    foldGutter(),

    // Undo and redo
    history(),

    // Keyboard shortcuts
    keymap.of([
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
        ...foldKeymap
    ]),

    grammarEditorTheme
];