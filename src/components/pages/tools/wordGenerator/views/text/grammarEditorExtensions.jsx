/* External Imports */
import { lineNumbers, highlightActiveLine, highlightActiveLineGutter, keymap, drawSelection } from "@codemirror/view";
import { indentOnInput, bracketMatching, foldGutter, foldKeymap } from "@codemirror/language";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { lintGutter, linter } from "@codemirror/lint";

/* Internal Imports */
import { grammarEditorTheme } from "./grammarEditorTheme";

export const grammarEditorExtensions = [
    lineNumbers(),
    highlightActiveLine(),
    highlightActiveLineGutter(),
    drawSelection(),

    indentOnInput(),
    bracketMatching(),
    foldGutter(),

    lintGutter(),

    history(),

    keymap.of([
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
        ...foldKeymap
    ]),
    
    grammarEditorTheme
];