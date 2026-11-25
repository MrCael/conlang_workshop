/* External Imports */
import { lineNumbers, highlightActiveLine, highlightActiveLineGutter, keymap, drawSelection } from "@codemirror/view";
import { indentOnInput, bracketMatching, foldGutter, foldKeymap } from "@codemirror/language";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { lintGutter, linter } from "@codemirror/lint";

/* Internal Imports */
import { grammarEditorTheme } from "./grammarEditorTheme";
import { toCodeMirrorDiagnostics } from "./toCodeMirrorDiagnostics";
import { wordGeneratorInterpreter } from "../../../../../../interpreters/wordGeneratorInterpreter";

export const grammarEditorExtensions = [
    lineNumbers(),
    highlightActiveLine(),
    highlightActiveLineGutter(),
    drawSelection(),

    indentOnInput(),
    bracketMatching(),
    foldGutter(),

    linter((view) => toCodeMirrorDiagnostics(wordGeneratorInterpreter(view.state.doc.toString()).diagnostics, view.state.doc.length), { delay: 300 }),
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