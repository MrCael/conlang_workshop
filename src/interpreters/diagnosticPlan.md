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
- **Rules are for phonotactic cleanup, not sound changes.** So **classes are only allowed in reject rules** (`SS !`, `VV !`), where bans are naturally stated over classes. Replace rules use phonemes only (step 10.9):
  - A class in a replace **output** has no sensible meaning for cleanup. A random pick would make rules non-deterministic, and mapping members by index is a sound-change feature.
  - A class in a replace **input** can only collapse the whole class into one fixed string. That's rarely wanted in cleanup, and a reject rule usually does the job better.
  - Revisit this if rule environments or index mapping are ever added.
- **Replace rule precedence.** When several replace rules match at the same position, the generator applies exactly one:
  1. **Longest input wins** (most segments). With `l > r` and `al > r`, `al` becomes `r`.
  2. **Still tied** means the inputs are identical (they contain only phonemes). If the outputs differ, the result would be arbitrary, so it's a `CONFLICTING_RULE` error (step 10.10). For example, `l > r` with `l > n`.

  The order rules are written in never affects precedence. Implementing this is the generator's job. The analyzer only reports conflicts (error) and shadowed rules (warning).

---

## Steps

Each sub-stage (1.1, 1.2, …) is **one commit**. Each one should leave the interpreter and editor working (no crash on valid or invalid input), so it can be tested on its own.

### 1. Define the diagnostic contract and reset state per run *(done)*

#### 1.1 Diagnostic shape, per-run reset, remove harness
- Internal shape (all stages): `{ from, to, severity: "error" | "warning" | "info", code, message, source }`. Use lowercase severities to match CodeMirror, and always include a `message`.
- Lexer, parser and analyzer are module-level singletons in [wordGeneratorInterpreter.js](src/interpreters/wordGeneratorInterpreter.js), so `this.diagnostics` (and the analyzer's `finalAst`) **build up across runs**. Live linting makes this visible right away. Reset them at the start of each `run()`.
- Delete the test harness at the bottom of [analyzers.js](src/interpreters/analyzers.js). It runs on import.

### 2. Parser span infrastructure ([parsers.js](src/interpreters/parsers.js) `Parser` class) *(done)*

#### 2.1 `advance()`, `span()`, and `match()` that consumes
- Add `this.previousToken` and an `advance()` method: `advance() { this.previousToken = this.tokens.current; this.tokens.next(); }`. Replace every `this.tokens.next()` with `advance()`.
- Add `span(from)` → `{ from, to: this.previousToken.to }`. Here `previousToken` is the **last token the node consumed**, not the new current token. `from` is captured *before* consuming anything, and `span` is called *after* the node's last `advance()`. Example for `C / X`: `from = C.from`, and after consuming `C`, `/`, `X`, `previousToken` is `X`, so `to = X.to`. The range is zero-width only when the node consumed nothing (a lambda production), and that's the correct result for an empty node.
- Every node then returns `{ ..., ...this.span(from) }`. Remove all "`to` = current token" captures, such as `element()`, `alternative()`, `word()`, `rule()`, and `weight()`'s lambda case.
- Change `match()` so that on success it **returns the token and advances**, which removes the `match` → `getToken` → `next` triplets. On failure it reports the error and recovers (step 4).

#### 2.2 Readable messages and `concatArrays`
- Build a readable `message` in `addDiagnostic` from code, expected and actual, e.g. ``Expected `=` but found `{` ``.
- Fix `concatArrays`: it's called as `concatArrays(a, b)` but takes one array of arrays, so the expected lists currently come out as individual characters. Change it to `concatArrays(...arrays)`.

#### 2.3 EOF and missing-token placement
- **EOF placement:** for `UNEXPECTED_EOF`, use a zero-width range at `previousToken.to` (right after the last good token). Otherwise every EOF error lands at the very end of the document.
- **Missing-token placement:** a failed `match()` mid-document is reported as `MISSING_TOKEN` with a zero-width range at `previousToken.to` (right after the last good token), and the message names what was found next, e.g. ``Missing `=` before `{` ``. Only `match()` does this. Failed production choices (`recover`/`recoverList`) are still `UNEXPECTED_TOKEN` and underline the offending token. At EOF, `UNEXPECTED_EOF` takes priority.

### 3. Store identifiers as tokens and fix the productions *(done)*

#### 3.1 Identifier tokens in syllables, words and entries
- `name`, `identifier`/`symbol`, phoneme `character`, member `name` and ENTRY `value` should all hold **tokens** (`{ value, from, to }`), not strings. Phoneme, class and member already do this partly. Finish the job for syllable, word and elementBase.
- Fix: `syllable()` and `word()` call an extra `tokens.next()` after `symbol()`, which skips `EQUALS`.

#### 3.2 Element spans
- Give every element node (ENTRY, GROUP, CHOICE, REPEAT's inner element) a span through `span(from)`.
- Fix: `alternative()`, `word()` and `rule()` call an extra `next()` after capturing `to`.

#### 3.3 Rule tokens and `ruleBody()`
- Rule `input`/`output`/`sequence` hold tokens.
- `ruleBody()` should consume its own tokens (`BANG`, or `GREATER ID`) and return the output as a token. Right now `rule()` advances past them after calling `ruleBody()`, which works, but `span()` requires each production to consume what it matches. Otherwise `previousToken` is stale when `rule()` computes its span.

### 4. Panic-mode recovery *(done)*

#### 4.1 `synchronize()` and safe defaults
- Add `synchronize(productionName)`, which skips tokens until the current token is in `sets[productionName].follow` (or is `EOF`).
- In every `else this.addDiagnostic(...)` branch, call `synchronize(...)`, then **return a safe default**: `[]` for list tails, `null` for optional pieces, and a placeholder node with `error: true` for required nodes. This stops parents from crashing on `...undefined`.

#### 4.2 Missing tokens and cascade suppression
- In `match()` failures, report the error but don't consume the token (treat it as missing), so the parent can continue.
- Suppress cascades: skip a new parser diagnostic if one already starts at the same `from`. This resolves the TODO in `wordGeneratorInterpreter`.

### 5. Analyzer uses token spans ([analyzers.js](src/interpreters/analyzers.js)) *(done)*

#### 5.1 Token spans everywhere
- Replace every `x.from + x.name.length` with `x.name.from, x.name.to` (or `identifier`, etc.). Read the `.value` field wherever a string is needed (trie inserts, comparisons, segmentation).

#### 5.2 Segmentation diagnostics and crash fixes
- For segmentation errors in an ENTRY or rule, highlight the entry/ID token, not the whole rule.
- `segmentStructure` keeps going with `ids` undefined after a failure (it should return `[]`).
- The "no valid / ambiguous segmentation" messages are dropped, and `invalidType` is undefined in those cases.

### 6. Interpreter orchestration ([wordGeneratorInterpreter.js](src/interpreters/wordGeneratorInterpreter.js)) *(done)*

#### 6.1 Skip the analyzer on syntax errors and sort
- Run the lexer, then the parser. If any diagnostic has severity `error`, **skip the analyzer** and return `{ state: null, diagnostics }`.
- Sort the diagnostics by `from` before returning them.

### 7. CodeMirror adapter (new small module, e.g. `src/interpreters/toCodeMirrorDiagnostics.js` or next to the editor) *(done)*

#### 7.1 `toCodeMirrorDiagnostics`
- `toCodeMirrorDiagnostics(diagnostics, docLength)` clamps `from`/`to` to `[0, docLength]`, makes sure `to >= from`, and passes along `severity`, `message` and `source`. You can append `code` to `message` or `source`.
- This is the **only** place that knows about CodeMirror, so the interpreter stays UI-independent.

### 8. Editor wiring ([grammarEditorExtensions.jsx](src/components/pages/tools/wordGenerator/views/text/grammarEditorExtensions.jsx), [grammarEditor.jsx](src/components/pages/tools/wordGenerator/views/text/grammarEditor.jsx)) *(done)*

#### 8.1 Live linter
- Add `linter((view) => toCodeMirrorDiagnostics(wordGeneratorInterpreter(view.state.doc.toString()).diagnostics, view.state.doc.length), { delay: 300 })` next to the existing `lintGutter()`.

#### 8.2 Save blocking and cleanup
- On Mod-S: run the interpreter, call `forceLinting(view)` to refresh the underlines, and only call `setActiveState` if there are no errors (that's what blocks the save).
- Remove the broken `useEffect` that dispatches `setDiagnostics`. It's never imported, and the name clashes with the `useState` setter. Remove the `diagnostics` state too.

### 9. Parser: `*` / `+` shorthands and the spans the new checks need ([parsers.js](src/interpreters/parsers.js)) *(done)*

#### 9.1 `*` / `+` grammar
- Grammar: `repetition -> LEFT_BRACE NUMBER repetitionRange RIGHT_BRACE optional | STAR optional | PLUS optional | lambda`.
  - `*` produces `{ min: 0, max: null }` and `+` produces `{ min: 1, max: null }`. These are the same node shapes as `{0,}` and `{1,}`, plus a `shorthand: true` flag so `SHORTHAND_AVAILABLE` skips them.
  - The lexer already has `Star` and `Plus` FSMs.
- Update `sets`:
  - Add `STAR` and `PLUS` to `repetition.first`.
  - Add them to every follow set that lists `LEFT_BRACE` as the start of a repetition (`elementBase`, `group`, `choice`, `optional`).
  - Update the grammar comment block too.

#### 9.2 Number tokens and marker spans
- `optional()` returns `probability` as a token `{ value: Number, from, to }`. It also adds `optionalSpan`, which runs from `?` through the number.
- `repetition()` keeps `min`/`max` as tokens and adds `repetitionSpan`, which runs from `{` to `}` (or covers the `*`/`+` token).
- In the analyzer, `stripSpan`/`assignElementIds` unwrap these tokens back to plain numbers, so the active state is unchanged.

#### 9.3 Section headings and document end
- `wordGeneratorParser()` records two new fields:
  - `ast.sections = [{ heading: token, key, count }]`. Capture the heading token *before* calling `this[key]()`.
  - `ast.end`: the EOF token's `from`.
- `sections`/`end` stay out of the active state.

### 10. Analyzer: error phase, then lint phase ([analyzers.js](src/interpreters/analyzers.js))

Overview (applies to every sub-stage below):
- The **error phase** (the existing checks) also gets number checks (10.1), phoneme-only replace rules (10.9) and rule conflicts (10.10, checked during `segmentRules`).
- After `segmentRules`, call `lintWordGenerator(ast)` **only if the analyzer has reported no errors**. Otherwise partial data (dropped entries, cycles) causes false "unused" or "single element" notes. The lint phase runs before `assignIds`, while tokens still have spans. Pass `"warning"`/`"info"` to the existing `addDiagnostic`.
- Shared helpers are added in the first sub-stage that needs them, and each is built once per run:
  - `forEachElement(elements, visit)` and `allZeroWeights(items)` (10.1).
  - `referenceIndex(ast)`: maps each identifier to the tokens that reference it. Used by the `UNUSED_*` checks (10.3).
  - `phonemesOf(id)` / `expandClass(id)`: a class's phoneme set, memoized. It's safe because it only runs once there are no cycles (10.4).
  - `elementShape(element)` / `elementsKey(elements)`: a canonical string with no spans, used to compare structures and alternatives (10.5).
  - `idsKey(tokens)` and `containsRun(haystack, needle)` (10.7).
  - `producibleSet(ast)`: the phonemes reachable from Words through syllables and classes, plus replace-rule outputs. Used by `UNREACHABLE_RULE` (10.8).
  - Rule conflicts and shadowing (10.10–10.11) need little new: replace inputs contain only phonemes, so `idsKey` and `containsRun` do most of the work. 10.10 adds the per-rule `checkRuleConflict`, called from `segmentRules`. 10.11 adds `idsList(tokens)` (the token values as an array, the un-stringified form of `idsKey`), which feeds `containsRun` and the rule text in messages.

#### 10.1 Number validation errors *(done)*
- `validateNumbers(ast)` runs before segmentation, so entries that fail to segment are still checked.
- Adds `INVALID_VALUE`, `INVALID_WEIGHT` and `INVALID_RANGE` (see the errors table).

#### 10.2 Lint phase scaffolding and section checks *(done)*
- The error gate after `segmentRules`, and `lintWordGenerator(ast)` calling the per-area lint methods.
- `EMPTY_SECTION` and `NO_WORDS`.

#### 10.3 Phoneme checks *(done)*
- `referenceIndex(ast)`.
- `SHARED_TRANSCRIPTION`, `REDUNDANT_SYMBOL` (phonemes, plus the shared `lintRedundantIdentifier` for `Vowels / Vowels`), and `UNUSED_PHONEME`.

#### 10.4 Class checks *(done)*
- `phonemesOf` / `expandClass`.
- `ZERO_WEIGHT` on members, `OVERLAPPING_MEMBER`, `IDENTICAL_CLASS` and `UNUSED_CLASS`.

#### 10.5 Structure checks *(done)*
- `elementShape` / `elementsKey`, and `lintStructures` shared by `lintSyllables` and `lintWords`.
- `IDENTICAL_STRUCTURE`, `UNUSED_SYLLABLE`, and `ZERO_WEIGHT` on word structures.

#### 10.6 Element checks *(done)*
- `lintElements`, `lintChoice` and `lintRepetition`.
- `NEVER_GENERATED`, `REDUNDANT_OPTIONAL`, `SINGLE_ELEMENT_GROUP`, `SINGLE_ALTERNATIVE_CHOICE`, `ZERO_WEIGHT` on alternatives, `DUPLICATE_ALTERNATIVE`, `REDUNDANT_REPETITION` and `SHORTHAND_AVAILABLE`.

#### 10.7 Rule redundancy checks *(done)*
- `NO_OP_RULE`, `DUPLICATE_RULE` and `SHADOWED_REJECT` (renamed to `SHADOWED_RULE` in 10.11).

#### 10.8 Unreachable rules *(done)*
- `producibleSet(ast)` and `UNREACHABLE_RULE`.

#### 10.9 Phoneme-only replace rules (error) *(done)*
- Split the `"RULE"` parent type into `"REPLACE_RULE"` and `"REJECT_RULE"`. In `TYPE_LABELS`, replace `RULE: "rule"` with both ("replace rule" / "reject rule"):
  - `segmentRules` passes `"REPLACE_RULE"` for `input`/`output` and `"REJECT_RULE"` for `sequence` (via `segmentRuleField`).
  - In `analyzeIdSemantics`, `"REJECT_RULE"` behaves like `"RULE"` does now. `"REPLACE_RULE"` also rejects classes (`invalidType: "CLASS"`).
- This gives an `INVALID_REFERENCE` error on the offending field token through the existing failure path, e.g. "A replace rule can't reference the class 'C'". Nothing else needs to change.
- Every later rule check can assume replace inputs and outputs contain only phonemes.

#### 10.10 Conflicting replace rules (error) *(done)*
- Checked inside the existing `segmentRules` loop, so the rules aren't looped over again. `segmentRuleField` returns whether the field segmented successfully.
  - `segmentRules` keeps a `rulesByInput` map (`idsKey` of the input → the first replace rule with that input). After a replace rule's input and output **both** segment successfully, it calls `checkRuleConflict(rule, rulesByInput)`.
  - A rule that fails to segment is never added to the map, so it can't cause a false conflict.
- `CONFLICTING_RULE`: a replace rule with the same input as an earlier rule (`idsKey`) but a different output. It's reported on the later rule and names the earlier one. Rules with identical input and output are `DUPLICATE_RULE` (info) instead.
- Unlike the other error-phase rule checks, this doesn't wait for an error-free AST. Only the two rules being compared need to be valid, so conflicts are reported alongside unrelated errors elsewhere.
- The error is added before the lint gate, so a conflict also skips the lint phase. This is required: lint diagnostics such as `NO_OP_RULE` span the whole rule, just like `CONFLICTING_RULE`. The interpreter keeps only one diagnostic per span, so a lint diagnostic on the same rule could hide the error and let the grammar be saved (e.g. `l > n, l > l`).

#### 10.11 Shadowed rules (warning / info) *(done)*
- `SHADOWED_REJECT` is renamed to `SHADOWED_RULE` and now covers replace rules too. There's no separate `OVERLAPPING_RULE` code.
- `lintRules` checks every rule in **one loop** (`NO_OP_RULE`, the `DUPLICATE_RULE` key, and `SHADOWED_RULE`), instead of a second pass over the reject rules. Each rule searches `ast.rules` for a rule that shadows it, so the result doesn't depend on rule order.
- Replace rules (**warning**): for each replace rule `A`, find a longer replace rule `B` whose input contains `A`'s input contiguously (`containsRun(B.input, A.input)`). For example, `l > r` is inside `al > r`, so `al > r` wins wherever both match. Flag `A` once, naming the first `B` found: "This rule input is already covered by the rule 'al > r'".
- Reject rules (**info**, same as the old `SHADOWED_REJECT`): flag a reject rule when a shorter reject rule's sequence appears contiguously in its own, e.g. `pa !` with `p !`. The message names the shorter rule: "This rule is already covered by the reject rule 'p !'".
- Replace and reject rules are never compared with each other. Reject rules don't compete, they all apply.
- A chain is flagged at every level: with `l > r, al > r, kal > n`, both `l > r` and `al > r` get `SHADOWED_RULE`.

#### 10.12 Whole-class reject rules (warning) *(done)*
- `REJECTED_CLASS` in `lintRules`: a reject rule whose segmented sequence is a single class, e.g. `S !`. It rejects every word containing any member of `S`, so none of those phonemes can ever be produced. The user probably meant to remove them from the inventory or to ban a sequence.
- Message, e.g.: "`S !` rejects every word containing a member of 'S', so 'S' can never be produced".
- `SS !` and single-phoneme rules like `p !` don't trigger it. If `S !` and `SS !` both exist, `SHADOWED_RULE` already flags `SS !`.

**New errors**
| Code | Trigger | Span |
|---|---|---|
| `INVALID_VALUE` | `?N` with N > 1 | probability token |
| `INVALID_WEIGHT` | Every member of a class, every alternative of a choice, or every word structure has weight 0. This error replaces that group's `ZERO_WEIGHT` warnings | class name / choice / `Words` heading |
| `INVALID_RANGE` | A repetition with min > max, or a count that isn't an integer | repetition marker |
| `INVALID_REFERENCE` (new case) | A replace rule's input or output references a class, e.g. `C > x` or `p > S`. Classes are only allowed in reject rules | the input / output token |
| `CONFLICTING_RULE` | Two replace rules with the same input but different outputs, e.g. `l > r` + `l > n` | the later rule |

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
| `REJECTED_CLASS` | A reject rule on a single class, e.g. `S !`, so no member of `S` can ever be produced | rule |
| `SHADOWED_RULE` (replace) | A longer replace rule contains this rule's input contiguously, so it wins wherever both match (`l > r` with `al > r`). The message names the rule that takes precedence | the outranked (shorter) rule |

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
| `REDUNDANT_OPTIONAL` | `?1`. A `?` on a repetition whose min is 0 (`C?{0,2}`, `C?*`) is **not** flagged: it changes how the element is generated, so it's allowed | `?…` marker |
| `NO_OP_RULE` | `a > a`: the input and output segment to the same IDs | rule |
| `DUPLICATE_RULE` | The same rule (same type and segmented IDs) appears twice | the later rule |
| `UNREACHABLE_RULE` | A rule segment that no word can produce. A segment is a phoneme, or a class none of whose phonemes can be produced. Replace-rule outputs count as producible. Skipped when there are no word structures (no `Words` section, or an empty one), since every rule would be flagged | the offending segment token |
| `SHADOWED_RULE` (reject) | `ab !` when a reject rule for a contiguous sub-sequence, e.g. `a !`, already exists | the longer rule |
| `REDUNDANT_SYMBOL` | `p/p` (an explicit transcription equal to the character, which is already the default) or `Vowels / Vowels` | symbol token |
| `SHORTHAND_AVAILABLE` | `{0,}` (suggest `*`) or `{1,}` (suggest `+`) | repetition marker |

### 11. Dedupe by severity ([wordGeneratorInterpreter.js](src/interpreters/wordGeneratorInterpreter.js))

#### 11.1 Highest severity wins
- `filterAndSortDiagnostics` keeps one diagnostic per span. Make the highest severity win (error > warning > info), and use stage order only as a tiebreak. Example: in `p/p`, where another phoneme also transcribes to `p`, `REDUNDANT_SYMBOL` (info) and `SHARED_TRANSCRIPTION` (warning) land on the same token, so the warning should win. Likewise `l > l, al > r` puts `NO_OP_RULE` (info) and `SHADOWED_RULE` (warning) on the same rule, and today `NO_OP_RULE` wins because it's added first.
- Add the new codes (including `CONFLICTING_RULE`, `SHADOWED_RULE` and `REJECTED_CLASS`) to the diagnostic code list comment.

### 12. Editor
- No changes, so no commit. `toCodeMirrorDiagnostics` already passes `warning`/`info` through, and Mod-S only blocks on `error`.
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
  - Structures containing groups, choices and repetitions (`{ (C)V[a/i]C{1,2} }`) don't crash the lint phase.
  - Mod-S succeeds when only warnings and info are present.
  - Warnings disappear while there's a syntax error and come back once it's fixed.
- Classes in rules (10.9, 10.12):
  - `C > x` and `p > S`: `INVALID_REFERENCE` on the class field, and Mod-S is blocked.
  - `SS !` is accepted, and `SHADOWED_RULE` still works with classes (`S !` + `SS !` flags `SS !`).
  - `S !`: `REJECTED_CLASS` warning, and Mod-S still succeeds. `SS !` and `p !` alone don't trigger it.
- Rule precedence (10.10–10.11):
  - `l > r, al > r` (in either order): a `SHADOWED_RULE` warning on `l > r` only.
  - `p !, pa !` (in either order): a `SHADOWED_RULE` info on `pa !` only.
  - `l > r, l > n`: `CONFLICTING_RULE` on `l > n`, Mod-S is blocked, and no warnings or info appear.
  - `l > r, l > r`: `DUPLICATE_RULE` only, not `CONFLICTING_RULE`.
  - `l > n, l > l`: `CONFLICTING_RULE` on `l > l` (not `NO_OP_RULE`), and Mod-S is blocked.
  - `l > r, l > n, l > t`: `CONFLICTING_RULE` on both `l > n` and `l > t`, each naming `l > r`.
  - A conflict is still reported when there's an unrelated error elsewhere (e.g. a duplicate class name).
  - `ab > x, bc > y`: no rule alerts (neither input contains the other).
