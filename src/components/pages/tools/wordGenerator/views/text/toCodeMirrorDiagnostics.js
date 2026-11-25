/*
    Adapter from the interpreter's diagnostics to CodeMirror's `Diagnostic` objects
    This is the only place that knows about CodeMirror's diagnostic format, so the interpreter stays UI-independent

    Interpreter diagnostic: { from, to, severity, code, message, source, ...extra }
    CodeMirror diagnostic:  { from, to, severity, message, source }
*/

const SEVERITIES = new Set(["error", "warning", "info", "hint"]);

/* Keep `value` within [min, max]; a missing or non-numeric value becomes `min` */
function clamp(value, min, max) {
    if (!Number.isFinite(value)) return min;
    return Math.min(Math.max(value, min), max);
}

/*
    Convert interpreter diagnostics to CodeMirror diagnostics for a document of length `docLength`
    - `from`/`to` are clamped to [0, docLength] and `to` is never before `from`, so CodeMirror never throws on an out-of-range position
    - The diagnostic code is shown alongside the stage in `source` (e.g. "PARSER · UNEXPECTED_TOKEN")
*/
export function toCodeMirrorDiagnostics(diagnostics, docLength) {
    return diagnostics.map(({ from, to, severity, code, message, source }) => {
        const start = clamp(from, 0, docLength);
        const end = clamp(to, start, docLength);

        return {
            from: start,
            to: end,
            severity: SEVERITIES.has(severity) ? severity : "error",
            message: message || code || "Unknown error",
            source: [source, code].filter(Boolean).join(" · ") || undefined
        };
    });
}
