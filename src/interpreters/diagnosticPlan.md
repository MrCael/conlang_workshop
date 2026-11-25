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

**Warnings and info (steps 9–12).** Steps 1–8 only cover errors. Steps 9–12 add **warnings**, for likely mistakes that don't block saving, and **info** alerts, for redundancy and style notes. The generator doesn't exist yet, so these semantics were decided up front:
- Generation always starts from **Words**. A syllable structure that no word uses is never generated.
- `?N` is a probability with **0 ≤ N ≤ 1** (`C?0.3` = 30%). The lexer already accepts decimals and can't produce negative numbers.
- A weight may be 0 (that's a warning). If every option in one pick has weight 0, that's an error.
- `*` and `+` are shorthand for `{0,}` and `{1,}`.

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

### 9. Parser: `*` / `+` shorthands and the spans the new checks need ([parsers.js](src/interpreters/parsers.js))
- Grammar: `repetition -> LEFT_BRACE NUMBER repetitionRange RIGHT_BRACE optional | STAR optional | PLUS optional | lambda`.
  - `*` produces `{ min: 0, max: null }` and `+` produces `{ min: 1, max: null }`. These are the same node shapes as `{0,}` and `{1,}`, plus a `shorthand: true` flag so `SHORTHAND_AVAILABLE` skips them.
  - The lexer already has `Star` and `Plus` FSMs.
- Update `sets`:
  - Add `STAR` and `PLUS` to `repetition.first`.
  - Add them to every follow set that lists `LEFT_BRACE` as the start of a repetition (`elementBase`, `group`, `choice`, `optional`).
  - Update the grammar comment block too.
- `optional()` returns `probability` as a token `{ value: Number, from, to }`. It also adds `optionalSpan`, which runs from `?` through the number.
- `repetition()` keeps `min`/`max` as tokens and adds `repetitionSpan`, which runs from `{` to `}` (or covers the `*`/`+` token).
- `wordGeneratorParser()` records two new fields:
  - `ast.sections = [{ heading: token, key, count }]`. Capture the heading token *before* calling `this[key]()`.
  - `ast.end`: the EOF token's `from`.
- In the analyzer, `stripSpan`/`assignElementIds` unwrap these tokens back to plain numbers, and `sections`/`end` stay out of the active state.

### 10. Analyzer: error phase, then lint phase ([analyzers.js](src/interpreters/analyzers.js))
- The **error phase** (the existing checks) also gets the number checks below (`INVALID_VALUE`, `INVALID_WEIGHT`, `INVALID_RANGE`).
- After `segmentRules`, call `lintWordGenerator(ast)` **only if the analyzer has reported no errors**. Otherwise partial data (dropped entries, cycles) causes false "unused" or "single element" notes. The lint phase runs before `assignIds`, while tokens still have spans. Pass `"warning"`/`"info"` to the existing `addDiagnostic`.
- Shared helpers, each built once per run:
  - `elementKey(element)`: a canonical string with no spans, used to compare structures and alternatives.
  - `referenceIndex(ast)`: maps each identifier to the tokens that reference it. Used by the `UNUSED_*` checks.
  - `expandClass(id)`: the class's phoneme set, memoized. It's safe because the lint phase only runs once there are no cycles.
  - `producibleSet(ast)`: the phonemes reachable from Words through syllables and classes, plus replace-rule outputs. Used by `UNREACHABLE_RULE`.

**New errors** (number validation)
| Code | Trigger | Span |
|---|---|---|
| `INVALID_VALUE` | `?N` with N > 1 | probability token |
| `INVALID_WEIGHT` | Every member of a class, every alternative of a choice, or every word structure has weight 0. This error replaces that group's `ZERO_WEIGHT` warnings | class name / choice / `Words` heading |
| `INVALID_RANGE` | A repetition with min > max, or a count that isn't an integer | repetition marker |

**Warnings**
| Code | Trigger | Span |
|---|---|---|
| `EMPTY_SECTION` | A section heading with no items | heading token |
| `NO_WORDS` | No `Words` section at all, so nothing gets generated. Skipped for a blank document (no sections) | zero-width at `ast.end` |
| `ZERO_WEIGHT` | Weight `0` on a member, alternative or word structure | weight token |
| `NEVER_GENERATED` | `?0`, `{0}` or `{0,0}` | the `?…` / `{…}` marker |
| `OVERLAPPING_MEMBER` | A class reaches the same phoneme in two ways, e.g. `{ S p }` where `S` contains `p`, or two subclasses that overlap | the later member that causes the overlap |
| `SHARED_TRANSCRIPTION` | Two phonemes have the same transcription, counting the default (a phoneme without a symbol is transcribed as its own character). Only an **explicit** transcription token is ever flagged, never a phoneme without a symbol. `ʃ/s` + `s` flags the `s` in `ʃ/s`. `ʃ/sh` + `s/sh` flags the later `sh` | an explicit transcription token |
| `DUPLICATE_ALTERNATIVE` | Two alternatives in one choice have the same elements (weights are ignored) | the later alternative |
| `NO_OP_RULE` | `a > a`: the input and output segment to the same IDs | rule |
| `DUPLICATE_RULE` | The same rule (same type and segmented IDs) appears twice | the later rule |

**Info**
| Code | Trigger | Span |
|---|---|---|
| `UNUSED_PHONEME` | No class, structure or rule references the phoneme's character | character token |
| `UNUSED_CLASS` | No class, structure or rule references the class's identifier | class name |
| `UNUSED_SYLLABLE` | No word structure references the syllable structure | syllable name |
| `IDENTICAL_CLASS` | The same member list as an earlier class, comparing **members as written plus their weights**, ignoring order and without expanding nested classes | the later class name |
| `IDENTICAL_STRUCTURE` | A syllable or word structure has the same elements as an earlier structure of the same kind | the later structure name |
| `SINGLE_ALTERNATIVE_CHOICE` | `[CV]` (only one alternative) | choice |
| `SINGLE_ELEMENT_GROUP` | `(C)` or `(C)?`. Checked **after** segmentation, so `(CV)` isn't flagged | group |
| `REDUNDANT_REPETITION` | `{1}` or `{1,1}` | repetition marker |
| `REDUNDANT_OPTIONAL` | `?` together with a repetition whose min is 0 (`C?{0,2}`, `C?*`), or `?1` | `?` marker |
| `UNREACHABLE_RULE` | A rule segment that no word can produce. A segment is a phoneme, or a class none of whose phonemes can be produced. Replace-rule outputs count as producible. Skipped when `NO_WORDS` applies | the offending segment token |
| `SHADOWED_REJECT` | `ab !` when a reject rule for a contiguous sub-sequence, e.g. `a !`, already exists | the longer rule |
| `REDUNDANT_SYMBOL` | `p/p` (an explicit transcription equal to the character, which is already the default) or `Vowels / Vowels` | symbol token |
| `SHORTHAND_AVAILABLE` | `{0,}` (suggest `*`) or `{1,}` (suggest `+`) | repetition marker |

### 11. Dedupe by severity ([wordGeneratorInterpreter.js](src/interpreters/wordGeneratorInterpreter.js))
- `filterAndSortDiagnostics` keeps one diagnostic per span. Make the highest severity win (error > warning > info), and use stage order only as a tiebreak. Example: in `p/p`, where another phoneme also transcribes to `p`, `REDUNDANT_SYMBOL` (info) and `SHARED_TRANSCRIPTION` (warning) land on the same token, so the warning should win.
- Add the new codes to the diagnostic code list comment.

### 12. Editor
- No changes. `toCodeMirrorDiagnostics` already passes `warning`/`info` through, and Mod-S only blocks on `error`.
- Warnings and info only appear in documents with no errors, because the analyzer is skipped when the lexer or parser reports an error (step 6).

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
- Warnings and info (steps 9–12): one minimal snippet per code. Each shows exactly that diagnostic, on the expected span. Also check:
  - `(CV)` gives no `SINGLE_ELEMENT_GROUP`.
  - `C*` and `V+` parse with no diagnostics, and `C{0,}` and `V{1,}` give `SHORTHAND_AVAILABLE`.
  - `ʃ/s` together with a plain `s` flags only the `s` in `ʃ/s`.
  - A blank document gives no `NO_WORDS`.
  - A class whose members all have weight 0 gives one `INVALID_WEIGHT` and no `ZERO_WEIGHT`.
  - Mod-S succeeds when only warnings and info are present.
  - Warnings disappear while there's a syntax error and come back once it's fixed.
