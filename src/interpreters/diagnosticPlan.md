# Diagnostic Plan: Interpreter → CodeMirror

## Context

The word generator interpreter (lexer → parser → analyzer) now returns diagnostics instead of throwing. The goal is for the CodeMirror grammar editor to show **every** diagnostic with the correct `from`/`to` range.

**Is putting `from`/`to` on everything the right approach?** Mostly yes. Carrying source spans is the standard way to do this. What's costing you effort is computing spans *by hand* in each production and in the analyzer (`from + name.length`, reading the *next* token's position). The fix is to:

1. **Give spans only to tokens** (the lexer already does this).
2. **Compute node spans in one place** in the parser: `from` = the first token's `from`, `to` = the **last consumed** token's `to`.
3. **Store identifiers in the AST as tokens** (`{ value, from, to }`) so the analyzer can point at the exact token and never calculate a position.
4. **Use one internal diagnostic shape, and one adapter** that converts it to CodeMirror's format.

Decisions made: lint **live while typing and on save** (save is blocked if there are errors), **panic-mode** parser recovery, and **skip the analyzer** when there are lexer or parser errors.

Lexer offsets use `value.length` (UTF-16 units). CodeMirror positions are also UTF-16, so keep it that way and don't switch to grapheme counts.

---

## Steps

### 1. Define the diagnostic contract and reset state per run
- Internal shape (all stages): `{ from, to, severity: "error" | "warning" | "info", code, message, source }`. Use lowercase severities to match CodeMirror, and always include a `message`.
- Lexer, parser and analyzer are module-level singletons in [wordGeneratorInterpreter.js](src/interpreters/wordGeneratorInterpreter.js), so `this.diagnostics` (and the analyzer's `finalAst`) **build up across runs**. Live linting makes this visible right away. Reset them at the start of each `run()`.
- Delete the test harness at the bottom of [analyzers.js:421-452](src/interpreters/analyzers.js#L421-L452). It runs on import.

### 2. Parser span infrastructure ([parsers.js](src/interpreters/parsers.js) `Parser` class)
- Add `this.previousToken` and an `advance()` method: `advance() { this.previousToken = this.tokens.current; this.tokens.next(); }`. Replace every `this.tokens.next()` with `advance()`.
- Add `span(from)` → `{ from, to: this.previousToken.to }`. Here `previousToken` is the **last token the node consumed**, not the new current token. `from` is captured *before* consuming anything, and `span` is called *after* the node's last `advance()`. Example for `C / X`: `from = C.from`, and after consuming `C`, `/`, `X`, `previousToken` is `X`, so `to = X.to`. The range is zero-width only when the node consumed nothing (a lambda production), and that's the correct result for an empty node.
- Every node then returns `{ ..., ...this.span(from) }`. Remove all "`to` = current token" captures, such as `element()`, `alternative()`, `word()`, `rule()`, and `weight()`'s lambda case.
- Change `match()` so that on success it **returns the token and advances**, which removes the `match` → `getToken` → `next` triplets. On failure it reports the error and recovers (step 4).
- Build a readable `message` in `addDiagnostic` from code, expected and actual, e.g. ``Expected `=` but found `{` ``.
- **EOF placement:** for `UNEXPECTED_EOF`, use a zero-width range at `previousToken.to` (right after the last good token). Otherwise every EOF error lands at the very end of the document.
- **Missing-token placement:** a failed `match()` mid-document is reported as `MISSING_TOKEN` with a zero-width range at `previousToken.to` (right after the last good token), and the message names what was found next, e.g. ``Missing `=` before `{` ``. Only `match()` does this. Failed production choices (`recover`/`recoverList`) are still `UNEXPECTED_TOKEN` and underline the offending token. At EOF, `UNEXPECTED_EOF` takes priority.
- Fix `concatArrays`: it's called as `concatArrays(a, b)` but takes one array of arrays, so the expected lists currently come out as individual characters. Change it to `concatArrays(...arrays)`.

### 3. Store identifiers as tokens and fix the productions
- `name`, `identifier`/`symbol`, phoneme `character`, member `name`, ENTRY `value`, rule `input`/`output`/`sequence` should all hold **tokens** (`{ value, from, to }`), not strings. Phoneme, class and member already do this partly. Finish the job for syllable, word, elementBase, rule and ruleBody.
- Give every element node (ENTRY, GROUP, CHOICE, REPEAT's inner element) a span through `span(from)`.
- Bugs found along the way:
  - `syllable()` and `word()` call an extra `tokens.next()` after `symbol()`, which skips `EQUALS`.
  - `alternative()`, `word()` and `rule()` call an extra `next()` after capturing `to`.
  - `ruleBody()` should consume its own tokens (`BANG`, or `GREATER ID`) and return the output as a token. Right now `rule()` advances past them after calling `ruleBody()`, which works, but `span()` requires each production to consume what it matches. Otherwise `previousToken` is stale when `rule()` computes its span.

### 4. Panic-mode recovery
- Add `synchronize(productionName)`, which skips tokens until the current token is in `sets[productionName].follow` (or is `EOF`).
- In every `else this.addDiagnostic(...)` branch, call `synchronize(...)`, then **return a safe default**: `[]` for list tails, `null` for optional pieces, and a placeholder node with `error: true` for required nodes. This stops parents from crashing on `...undefined`.
- In `match()` failures, report the error but don't consume the token (treat it as missing), so the parent can continue.
- Suppress cascades: skip a new parser diagnostic if one already starts at the same `from`. This resolves the TODO in `wordGeneratorInterpreter`.

### 5. Analyzer uses token spans ([analyzers.js](src/interpreters/analyzers.js))
- Replace every `x.from + x.name.length` with `x.name.from, x.name.to` (or `identifier`, etc.). Read the `.value` field wherever a string is needed (trie inserts, comparisons, segmentation).
- For segmentation errors in an ENTRY or rule, highlight the entry/ID token, not the whole rule.
- Crash fixes:
  - `segmentStructure` keeps going with `ids` undefined after a failure (it should return `[]`).
  - The "no valid / ambiguous segmentation" messages are dropped, and `invalidType` is undefined in those cases.

### 6. Interpreter orchestration ([wordGeneratorInterpreter.js](src/interpreters/wordGeneratorInterpreter.js))
- Run the lexer, then the parser. If any diagnostic has severity `error`, **skip the analyzer** and return `{ state: null, diagnostics }`.
- Sort the diagnostics by `from` before returning them.

### 7. CodeMirror adapter (new small module, e.g. `src/interpreters/toCodeMirrorDiagnostics.js` or next to the editor)
- `toCodeMirrorDiagnostics(diagnostics, docLength)` clamps `from`/`to` to `[0, docLength]`, makes sure `to >= from`, and passes along `severity`, `message` and `source`. You can append `code` to `message` or `source`.
- This is the **only** place that knows about CodeMirror, so the interpreter stays UI-independent.

### 8. Editor wiring ([grammarEditorExtensions.jsx](src/components/pages/tools/wordGenerator/views/text/grammarEditorExtensions.jsx), [grammarEditor.jsx](src/components/pages/tools/wordGenerator/views/text/grammarEditor.jsx))
- Add `linter((view) => toCodeMirrorDiagnostics(wordGeneratorInterpreter(view.state.doc.toString()).diagnostics, view.state.doc.length), { delay: 300 })` next to the existing `lintGutter()`.
- On Mod-S: run the interpreter, call `forceLinting(view)` to refresh the underlines, and only call `setActiveState` if there are no errors (that's what blocks the save).
- Remove the broken `useEffect` that dispatches `setDiagnostics`. It's never imported, and the name clashes with the `useState` setter. Remove the `diagnostics` state too.

---

## Verification
- Type valid grammar (the sample in the old analyzer harness): no diagnostics, and Mod-S updates the active state.
- One error per stage. Check that the underline covers exactly the offending text:
  - lexer: stray `@`
  - parser: `Consonants / C { p }` with the `=` missing (zero-width `MISSING_TOKEN` marker right after `C`)
  - analyzer: duplicate class identifier (underline on the identifier, not the start of the line)
- Several syntax errors in one document: each one is reported once, with no crash and no cascade.
- Text with multi-codepoint graphemes (e.g. `t̃`) before an error: the underline is still aligned.
- Edit repeatedly: the diagnostic count doesn't grow (confirms step 1's reset).
- Mod-S with errors present: the active state doesn't change.
