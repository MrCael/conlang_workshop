import { Trie, IdentifierError } from "./trie.js"

class Analyzer {
    constructor(_analyze) {
        this.analyze = this[_analyze];
        this.segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
        this.diagnostics = [];
        this.state = {};
    }

    graphemes(inputString) {
        return [...this.segmenter.segment(inputString)].map((segment) => segment.segment);
    }

    /*
        `token` is any AST node or token with a `from` and `to`; the diagnostic covers exactly that range
        Only one diagnostic is reported per range: if two checks catch the same problem (e.g. a class without a `/ symbol` has the same token as its name and identifier), the first one wins
    */
    addDiagnostic(token, code, message, severity = "error") {
        this.diagnostics.push({ from: token.from, to: token.to, severity, code, message, source: "ANALYZER" });
    }

    /* Remove the source position fields from a node so they don't end up in the active state */
    stripSpan({ from, to, error, optionalSpan, repetitionSpan, ...rest }) {
        return rest;
    }

    /* Unwrap an element's number tokens (`?` probability, repetition min / max) back to plain numbers, or null if absent */
    unwrapNumbers(element) {
        const unwrapped = { ...element };

        if ("probability" in unwrapped) unwrapped.probability = unwrapped.probability?.value ?? null;
        if ("min" in unwrapped) unwrapped.min = unwrapped.min?.value ?? null;
        if ("max" in unwrapped) unwrapped.max = unwrapped.max?.value ?? null;

        return unwrapped;
    }

    /* Hook for subclasses to clear per-run state */
    reset() {
        this.diagnostics = [];
        this.state = {};
    }

    run(ast) {
        this.reset();
        return { state: this.analyze(ast), diagnostics: this.diagnostics };
    }
}

export class WordGeneratorAnalyzer extends Analyzer {
    /* Readable labels for structure types, used in diagnostic messages */
    static TYPE_LABELS = {
        CLASS: "class",
        SYLLABLE: "syllable structure",
        WORD: "word structure",
        REPLACE_RULE: "replace rule",
        REJECT_RULE: "reject rule"
    };

    constructor() {
        super("analyzeWordGenerator");
    }

    analyzeWordGenerator(ast) {
        /* Check for duplicate identifiers */
        this.idTrie = new Trie();
        this.buildIdTrie(ast);

        /* Class Analysis */
        this.analyzeClassSemantics(ast);
        this.analyzeClassDependencies(ast.classes);

        /* Number Validation (weights, probabilities, repetition counts). Runs before segmentation, so entries that fail to segment are still checked */
        this.validateNumbers(ast);

        /* Syllable Analysis */
        this.checkDuplicateNames(ast.syllables, "syllable structure");
        this.segmentStructure(ast.syllables, "SYLLABLE", ast);

        /* Word Analysis */
        this.checkDuplicateNames(ast.words, "word structure");
        this.segmentStructure(ast.words, "WORD", ast);

        /* Rule Analysis */
        this.segmentRules(ast);

        /*
            Lint Phase (warnings and info)
            Only runs on an error-free AST: after an error, entries may have been dropped or classes may form a cycle, which would cause false "unused" or "single element" notes
            Runs before ID assignment, while tokens still have spans
        */
        if (!this.diagnostics.some((diagnostic) => diagnostic.severity === "error")) this.lintWordGenerator(ast);

        /* ID Assignment */
        this.assignIds(ast);

        return this.state;
    }

    /* This function adds a single identifier token to the ID trie and adds an error to the diagnostics list if the trie throws an error */
    insertIdentifier(identifier) {
        try {
            this.idTrie.insert(this.graphemes(identifier.value));
        } catch (error) {
            if (error instanceof IdentifierError) {
                this.addDiagnostic(identifier, "DUPLICATE_IDENTIFIER", `Duplicate identifier: '${identifier.value}'`);
            } else throw error;
        }
    }

    /*
        This function builds a trie of all valid identifiers in the AST for the ID segmentation functions
        As a byproduct, it also checks for duplicate identifiers
    */
    buildIdTrie(ast) {
        for (const phoneme of ast.phonemes) {
            this.insertIdentifier(phoneme.character);
        }

        for (const _class of ast.classes) {
            this.insertIdentifier(_class.identifier);
        }

        for (const syllable of ast.syllables) {
            this.insertIdentifier(syllable.identifier);
        }

        for (const word of ast.words) {
            this.insertIdentifier(word.identifier);
        }
    }

    /*
        Requirements:
        - Classes may not share names or identifiers
        - Classes may not share identifiers with a phoneme character
        - Class members must be phoneme characters or class identifiers (not syllable or word structure identifiers)
        - Classes may not list the same member more than once
    */
    analyzeClassSemantics(ast) {
        this.checkDuplicateNames(ast.classes, "class");

        for (const currentClass of ast.classes) {
            const seenMembers = new Set();

            for (const member of currentClass.members) {
                const memberName = member.name.value;

                /* Only the second and later occurrences are flagged. They are left untyped so the dependency analyzer skips them; the first occurrence is still analyzed */
                if (seenMembers.has(memberName)) {
                    this.addDiagnostic(member.name, "DUPLICATE_MEMBER", `'${memberName}' is already a member of this class`);
                    continue;
                }

                seenMembers.add(memberName);

                /* Check for a phoneme or class first, so a member that is a class is never reported as another structure when its identifier is also defined elsewhere (that duplicate is reported by buildIdTrie) */
                const isPhoneme = ast.phonemes.some((phoneme) => phoneme.character.value === memberName);
                const isClass = ast.classes.some((_class) => _class.identifier.value === memberName);

                /* Give members a type label for the dependency analyzer */
                if (isPhoneme) member.type = "PHONEME";
                else if (isClass) member.type = "CLASS";
                else {
                    const { idValid, invalidType } = this.analyzeIdSemantics(memberName, "CLASS", ast);

                    if (!idValid) this.addDiagnostic(member.name, "INVALID_REFERENCE", `A class can't reference the ${WordGeneratorAnalyzer.TYPE_LABELS[invalidType]} '${memberName}'`);
                    else this.addDiagnostic(member.name, "UNDEFINED_REFERENCE", `'${memberName}' must be a phoneme character or a class identifier`);
                }
            }
        }
    }

    /* This function traverses the class dependency graph and adds an error if a cycle is detected */
    analyzeClassDependencies(classes) {
        const rejectCycle = (_class) => {
            const identifier = _class.identifier.value;

            classState.set(identifier, "VISITING");
            path.push(identifier);

            for (const member of _class.members) {
                if (member.type !== "CLASS") continue;

                const memberName = member.name.value;
                const memberState = classState.get(memberName);

                if (memberState === "VISITING") {
                    const cycle = [...path.slice(path.indexOf(memberName)), memberName];
                    this.addDiagnostic(member.name, "CIRCULAR_DEPENDENCY", `Class dependency cycle detected: ${cycle.join(" -> ")}`);
                    continue;
                }

                if (memberState === "VISITED") continue;

                rejectCycle(classMap.get(memberName));
            }

            path.pop();
            classState.set(identifier, "VISITED");
        }

        /* Build a map of identifiers to classes */
        const classMap = new Map();
        for (const _class of classes) {
            classMap.set(_class.identifier.value, _class);
        }

        const classState = new Map();
        const path = [];

        for (const _class of classes) {
            if (!classState.has(_class.identifier.value)) rejectCycle(_class);
        }
    }

    /*
        Requirements:
        - Syllable structures may not share names or identifiers
        - Syllable structures may not share identifiers with classes or phoneme characters
    */
    analyzeSyllableSemantics(syllables) {
        this.checkDuplicateNames(syllables, "syllable structure");
    }

    /* This function traverses a section and segments all identifiers */
    segmentStructure(items, type, ast) {
        const traverse = (current) => {
            switch (current.type) {
                case "ENTRY": {
                    const segmentationResult = this.segmentIdentifiers(current.value, type, ast);

                    /* Highlight only the entry's ID token, then drop the entry so traversal can continue */
                    if (segmentationResult.status !== "SUCCESS") {
                        this.addDiagnostic(current.value, segmentationResult.code, segmentationResult.message);
                        return [];
                    }

                    const ids = segmentationResult.references;

                    /* Each segmented ID becomes its own entry, spanning just its part of the original token */
                    return ids.map((id, index) => {
                        const isLast = index === ids.length - 1;

                        return {
                            type: "ENTRY",
                            value: id,
                            optional: isLast ? current.optional : false,
                            probability: isLast ? current.probability : null,
                            optionalSpan: isLast ? current.optionalSpan : null,
                            from: id.from,
                            to: id.to
                        };
                    });
                } case "GROUP": {
                    current.elements = traverseList(current.elements);
                    return [current];
                } case "CHOICE": {
                    current.alternatives.forEach(traverse);
                    return [current];
                } case "ALTERNATIVE": {
                    current.elements = traverseList(current.elements);
                    return [current];
                } case "REPEAT": {
                    const elements = traverse(current.element);

                    /* The repeated element failed to segment and was already reported */
                    if (elements.length === 0) return [];

                    /* Only the last segmented ID is repeated, e.g. `CV{2}` repeats V */
                    const last = elements.pop();
                    const repeated = { ...current, element: last, from: last.from };

                    return [...elements, repeated];
                } default: {
                    throw new Error(`Unknown element type: ${current.type}`);
                }
            }
        };

        const traverseList = (elements) => {
            return elements.flatMap(traverse);
        };

        for (const item of items) {
            item.elements = traverseList(item.elements);
        }
    }

    /*
        This function uses dynamic programming to segment an identifier token into the identifiers it is made of
        On success, returns the identifiers as tokens ({ value, from, to }) positioned inside the original token
        On failure, returns a diagnostic code and message
    */
    segmentIdentifiers(idToken, parentType, ast) {
        const idSequence = idToken.value;
        const graphemes = this.graphemes(idSequence);
        const length = graphemes.length;

        // ways[i] stores up to two segmentations of the suffix beginning at position i
        const ways = new Array(length + 1);

        // The empty suffix has one valid segmentation: [].
        ways[length] = [[]];

        // Calculate results from right to left.
        for (let i = length - 1; i >= 0; i--) {
            const matches = this.idTrie.findMatches(graphemes, i);
            const currentWays = [];

            for (const match of matches) {
                const suffixWays = ways[match.endIndex];

                for (const suffix of suffixWays) {
                    currentWays.push([match.identifier, ...suffix]);

                    if (currentWays.length === 2) break;
                }

                if (currentWays.length === 2) break;
            }

            ways[i] = currentWays;
        }

        const segmentations = ways[0];

        if (segmentations.length === 0) {
            return { status: "FAILURE", code: "UNDEFINED_REFERENCE", message: `'${idSequence}' can't be split into defined identifiers` };
        }

        if (segmentations.length > 1) {
            return { status: "FAILURE", code: "INVALID_REFERENCE", message: `'${idSequence}' is ambiguous: it can be read as '${segmentations[0].join(" ")}' or '${segmentations[1].join(" ")}'` };
        }

        /* Check the results based on a passed in section to decide if they are valid identifiers for the section */
        for (const id of segmentations[0]) {
            const { idValid, invalidType } = this.analyzeIdSemantics(id, parentType, ast);

            if (!idValid) {
                return { status: "FAILURE", code: "INVALID_REFERENCE", message: `A ${WordGeneratorAnalyzer.TYPE_LABELS[parentType]} can't reference the ${WordGeneratorAnalyzer.TYPE_LABELS[invalidType]} '${id}'` };
            }
        }

        /* Convert the identifiers to tokens. Offsets use string length (UTF-16 units) to match the lexer and CodeMirror */
        let offset = idToken.from;
        const references = segmentations[0].map((id) => {
            const token = { value: id, from: offset, to: offset + id.length };
            offset = token.to;
            return token;
        });

        return { status: "SUCCESS", references };
    }

    /* This function checks whether an identifier is a valid reference for the structure type that is referencing it */
    analyzeIdSemantics(identifier, parentType, ast) {
        const isClass = ast.classes.some((c) => c.identifier.value === identifier);
        const isSyllable = ast.syllables.some((s) => s.identifier.value === identifier);
        const isWord = ast.words.some((w) => w.identifier.value === identifier);

        switch(parentType) {
            case "CLASS":
            case "SYLLABLE":
            case "REJECT_RULE": {
                if (isSyllable) return { idValid: false, invalidType: "SYLLABLE" };
                if (isWord) return { idValid: false, invalidType: "WORD" };
                return { idValid: true };
            } case "REPLACE_RULE": {
                /* Replace rules are phonotactic cleanup, so they may only reference phonemes. Classes are only allowed in reject rules */
                if (isClass) return { idValid: false, invalidType: "CLASS" };
                if (isSyllable) return { idValid: false, invalidType: "SYLLABLE" };
                if (isWord) return { idValid: false, invalidType: "WORD" };
                return { idValid: true };
            } case "WORD": {
                if (isWord) return { idValid: false, invalidType: "WORD" };
                return { idValid: true };
            } default: {
                throw new Error(`Invalid parent type: ${parentType}`);
            }
        }
    }

    /*
        Requirements:
        - Words may not share names or identifiers
        - Words may not share identifiers with syllable structures, classes, or phoneme characters
    */
    analyzeWordSemantics(words) {
        this.checkDuplicateNames(words, "word structure");
    }

    /* Flag each item whose name was already used by an earlier item in the same section, so only the second and later definitions are reported */
    checkDuplicateNames(items, label) {
        const seenNames = new Set();

        for (const item of items) {
            if (seenNames.has(item.name.value)) {
                this.addDiagnostic(item.name, "DUPLICATE_IDENTIFIER", `'${item.name.value}' is already defined as a ${label} name`);
            }

            seenNames.add(item.name.value);
        }
    }

    /* Segment a single rule field in place, highlighting only that field's ID token on failure */
    segmentRuleField(rule, field, parentType, ast) {
        const result = this.segmentIdentifiers(rule[field], parentType, ast);

        if (result.status === "SUCCESS") {
            rule[field] = result.references;
            return true;
        }

        this.addDiagnostic(rule[field], result.code, result.message);
        rule[field] = [];
        return false;
    }

    /*
        Check the current rule against all previously segmented rules.
        If the current rule has the same input but different output than a previous rule, add an error diagnostic.
    */
    checkRuleConflict(rule, rulesByInput) {
        const inputKey = this.idsKey(rule.input);
        const earlier = rulesByInput.get(inputKey);

        if (!earlier) rulesByInput.set(inputKey, rule);
        else if (this.idsKey(earlier.output) !== this.idsKey(rule.output)) {
            const ruleText = `${earlier.input.map((t) => t.value).join("")} > ${earlier.output.map((t) => t.value).join("")}`;
            this.addDiagnostic(rule, "CONFLICTING_RULE", `This rule conflicts with the earlier rule '${ruleText}'`);
        }
    }

    /* Segment each rule field and check for conflicting replace rules after segmentation */
    segmentRules(ast) {
        const rulesByInput = new Map();

        for (const rule of ast.rules) {
            if (rule.type === "REPLACE") {
                const inputSegmented = this.segmentRuleField(rule, "input", "REPLACE_RULE", ast);
                const outputSegmented = this.segmentRuleField(rule, "output", "REPLACE_RULE", ast);

                if (inputSegmented && outputSegmented) this.checkRuleConflict(rule, rulesByInput);
            } else if (rule.type === "REJECT") {
                this.segmentRuleField(rule, "sequence", "REJECT_RULE", ast);
            } else throw new Error(`Invalid rule type: ${rule.type}`);
        }
    }

    /* Visit every element in a list, including nested group elements, choice alternatives, and repeated elements */
    forEachElement(elements, visit) {
        for (const element of elements) {
            visit(element);

            switch (element.type) {
                case "GROUP": /* Same logic as for alternatives */
                case "ALTERNATIVE": this.forEachElement(element.elements, visit); break;
                case "CHOICE": this.forEachElement(element.alternatives, visit); break;
                case "REPEAT": this.forEachElement([element.element], visit); break;
            }
        }
    }

    /* A plain, span-free description of an element, so two elements can be compared by structure */
    elementShape(element) {
        const optional = element.optional ? ["?", element.probability?.value ?? null] : null; /* TODO: Account for default probability here once that is established */

        switch (element.type) {
            case "ENTRY": return ["ENTRY", element.value.value, optional];
            case "GROUP": return ["GROUP", element.elements.map((element) => this.elementShape(element)), optional];
            case "CHOICE": return ["CHOICE", element.alternatives.map((element) => this.elementShape(element)), optional];
            case "ALTERNATIVE": return ["ALTERNATIVE", element.elements.map((element) => this.elementShape(element)), element.weight.value];
            case "REPEAT": return ["REPEAT", this.elementShape(element.element), element.min.value, element.max?.value ?? null, optional];
            default: throw new TypeError(`Unknown element type: ${element.type}`);
        }
    }

    /* A canonical string for a list of elements. Lists with the same key have the same structure */
    elementsKey(elements) {
        return JSON.stringify(elements.map((element) => this.elementShape(element)));
    }

    /* True if a list of weighted items (members, alternatives, word structures) is non-empty and every weight is 0 */
    allZeroWeights(items) {
        return items.length > 0 && items.every((item) => item.weight.value === 0);
    }

    /*
        Error phase number checks:
        - INVALID_VALUE: a `?N` probability above 1
        - INVALID_WEIGHT: every member of a class, every alternative of a choice, or every word structure has weight 0 (nothing could ever be chosen)
        - INVALID_RANGE: a repetition count that isn't a whole number, or a minimum above the maximum
    */
    validateNumbers(ast) {
        for (const _class of ast.classes) {
            if (this.allZeroWeights(_class.members)) this.addDiagnostic(_class.name, "INVALID_WEIGHT", `Every member of '${_class.name.value}' has weight 0, so none can be chosen`);
        }

        for (const structure of [...ast.syllables, ...ast.words]) {
            this.forEachElement(structure.elements, (element) => {
                if (element.probability && element.probability.value > 1) {
                    this.addDiagnostic(element.probability, "INVALID_VALUE", `A probability must be between 0 and 1, but found ${element.probability.value}`);
                }

                if (element.type === "CHOICE" && this.allZeroWeights(element.alternatives)) {
                    this.addDiagnostic(element, "INVALID_WEIGHT", "Every alternative of this choice has weight 0, so none can be chosen");
                }

                if (element.type === "REPEAT") {
                    const { min, max, repetitionSpan } = element;

                    if (!Number.isInteger(min.value) || (max && !Number.isInteger(max.value))) {
                        this.addDiagnostic(repetitionSpan, "INVALID_RANGE", "Repetition counts must be whole numbers");
                    } else if (max && min.value > max.value) {
                        this.addDiagnostic(repetitionSpan, "INVALID_RANGE", `The minimum repetition count (${min.value}) is greater than the maximum (${max.value})`);
                    }
                }
            });
        }

        if (this.allZeroWeights(ast.words)) {
            const heading = ast.sections.find((section) => section.key === "words").heading;
            this.addDiagnostic(heading, "INVALID_WEIGHT", "Every word structure has weight 0, so no word can be generated");
        }
    }

    /*
        Lint phase: warnings for likely mistakes and info for redundancy and style. Neither blocks saving
        Only called when the analyzer found no errors, so every reference is defined, segmented, and free of cycles
    */
    lintWordGenerator(ast) {
        /* Shared lookups, built once per run */
        this.classMap = new Map(ast.classes.map((_class) => [_class.identifier.value, _class]));
        this.classExpansions = new Map();
        const references = this.referenceIndex(ast);

        this.lintSections(ast);
        this.lintPhonemes(ast.phonemes, references);
        this.lintClasses(ast.classes, references);
        this.lintSyllables(ast.syllables, references);
        this.lintWords(ast.words);
        this.lintRules(ast);
    }

    /* Map each identifier to the tokens that reference it (class members, structure entries, and rule segments) */
    referenceIndex(ast) {
        /*
            Key: token value
            Value: list of tokens with a matching value
        */
        const index = new Map();
        const add = (token) => {
            if (!index.has(token.value)) index.set(token.value, []);
            index.get(token.value).push(token);
        };

        for (const _class of ast.classes) _class.members.forEach((member) => add(member.name));

        for (const structure of [...ast.syllables, ...ast.words]) {
            this.forEachElement(structure.elements, (element) => {
                if (element.type === "ENTRY") add(element.value);
            });
        }

        for (const rule of ast.rules) {
            if (rule.type === "REPLACE") [...rule.input, ...rule.output].forEach(add);
            else rule.sequence.forEach(add);
        }

        return index;
    }

    /* The set of phoneme characters a phoneme character or class identifier stands for */
    phonemesOf(identifier) {
        return this.classMap.has(identifier) ? this.expandClass(identifier) : new Set([identifier]);
    }

    /* The set of phoneme characters a class contains, including through nested classes. Memoized; safe because the lint phase only runs without cycles */
    expandClass(identifier) {
        if (this.classExpansions.has(identifier)) return this.classExpansions.get(identifier);

        const phonemes = new Set();
        for (const member of this.classMap.get(identifier).members) {
            for (const phoneme of this.phonemesOf(member.name.value)) phonemes.add(phoneme);
        }

        this.classExpansions.set(identifier, phonemes);
        return phonemes;
    }

    /* The phoneme characters that can appear in a generated word: those reachable from word structures (through syllables and classes), plus replace rule outputs */
    producibleSet(ast) {
        const producible = new Set();
        /*
            Key: syllable identifier token value
            Value: corresponding syllable ast node
        */
        const syllableMap = new Map(ast.syllables.map((syllable) => [syllable.identifier.value, syllable]));
        const visitedSyllables = new Set();

        const addElements = (elements) => this.forEachElement(elements, (element) => {
            if (element.type === "ENTRY") {
                const identifier = element.value.value;
                const syllable = syllableMap.get(identifier);

                /* If current element is not a syllable, add all phonemes in the class (or the phoneme iteself) to the set of producible phonemes */
                if (!syllable) this.phonemesOf(identifier).forEach((phoneme) => producible.add(phoneme));
                /* Otherwise, if the syllable has not been visited, add it to the visited list and add all producible phonemes to the set */
                else if (!visitedSyllables.has(identifier)) {
                    visitedSyllables.add(identifier);
                    addElements(syllable.elements);
                }
            }
        });

        for (const word of ast.words) addElements(word.elements);

        for (const rule of ast.rules) {
            if (rule.type === "REPLACE") {
                /* Add each phoneme in the output of a replace rule to the set of producible phonemes */
                for (const token of rule.output) this.phonemesOf(token.value).forEach((phoneme) => producible.add(phoneme));
            }
        }

        return producible;
    }

    /* EMPTY_SECTION and NO_WORDS */
    lintSections(ast) {
        for (const section of ast.sections) {
            if (section.count === 0) this.addDiagnostic(section.heading, "EMPTY_SECTION", `The ${section.heading.value} section is empty`, "warning");
        }

        /* A blank document has no sections and gets no warning */
        if (ast.sections.length > 0 && !ast.sections.some((section) => section.key === "words")) {
            this.addDiagnostic({ from: ast.end, to: ast.end }, "NO_WORDS", "There is no Words section, so no words will be generated", "warning");
        }
    }

    /* SHARED_TRANSCRIPTION, REDUNDANT_SYMBOL, and UNUSED_PHONEME */
    lintPhonemes(phonemes, references) {
        /* A phoneme without a `/ symbol` uses its character as its transcription, and both fields hold the same token */
        const isExplicit = (phoneme) => phoneme.transcription !== phoneme.character;

        /*
            Group phonemes by transcription. Only explicit transcriptions are flagged:
            - If a phoneme in the group uses the default transcription, every explicit transcription in the group is flagged
            - Otherwise, every explicit transcription after the first is flagged

            Key: transcription as a string
            Value: list of transcription tokens
        */
        const groups = new Map();
        for (const phoneme of phonemes) {
            const transcription = phoneme.transcription.value;
            if (!groups.has(transcription)) groups.set(transcription, []);
            groups.get(transcription).push(phoneme);
        }

        for (const [transcription, group] of groups) {
            if (group.length >= 2) {
                const original = group.find((phoneme) => !isExplicit(phoneme)) ?? group[0];

                for (const phoneme of group) {
                    if (phoneme !== original && isExplicit(phoneme)) {
                        this.addDiagnostic(phoneme.transcription, "SHARED_TRANSCRIPTION", `'${phoneme.character.value}' is transcribed as '${transcription}', the same as '${original.character.value}'`, "warning");
                    }
                }
            }
        }

        for (const phoneme of phonemes) {
            if (isExplicit(phoneme) && phoneme.transcription.value === phoneme.character.value) {
                this.addDiagnostic(phoneme.transcription, "REDUNDANT_SYMBOL", `'${phoneme.character.value}' is already transcribed as itself by default`, "info");
            }

            if (!references.has(phoneme.character.value)) {
                this.addDiagnostic(phoneme.character, "UNUSED_PHONEME", `The phoneme '${phoneme.character.value}' is never used`, "info");
            }
        }
    }

    /* ZERO_WEIGHT (members), OVERLAPPING_MEMBER, IDENTICAL_CLASS, UNUSED_CLASS, and REDUNDANT_SYMBOL */
    lintClasses(classes, references) {
        /*
            Key: stringified class member list without traversing member classes
            Value: corresponding class ast node
        */
        const seenMemberLists = new Map();

        for (const _class of classes) {
            /* An all-zero class is an INVALID_WEIGHT error instead */
            if (!this.allZeroWeights(_class.members)) {
                for (const member of _class.members) {
                    if (member.weight.value === 0) this.addDiagnostic(member.weight, "ZERO_WEIGHT", `'${member.name.value}' has weight 0, so it is never chosen`, "warning");
                }
            }

            /* A member overlaps when it reaches a phoneme that an earlier member of the same class already reaches */
            const reached = new Set();
            for (const member of _class.members) {
                const phonemes = this.phonemesOf(member.name.value);
                const shared = [...phonemes].filter((phoneme) => reached.has(phoneme));

                if (shared.length > 0) {
                    /* TODO: Make this error more descriptive of where the overlapping members come from. It is not currently displayed if they come from a subclass or not.  */
                    this.addDiagnostic(member.name, "OVERLAPPING_MEMBER", `'${member.name.value}' overlaps earlier members of this class: ${shared.join(" ")}`, "warning");
                }

                phonemes.forEach((phoneme) => reached.add(phoneme));
            }

            /* Members are compared as written with their weights, ignoring order and without expanding nested classes */
            const memberKey = JSON.stringify(_class.members.map((member) => [member.name.value, member.weight.value]).sort());
            const identicalClass = seenMemberLists.get(memberKey);

            if (identicalClass) this.addDiagnostic(_class.name, "IDENTICAL_CLASS", `'${_class.name.value}' has the same members as '${identicalClass.name.value}'`, "info");
            else seenMemberLists.set(memberKey, _class);

            if (!references.has(_class.identifier.value)) {
                this.addDiagnostic(_class.name, "UNUSED_CLASS", `The class '${_class.name.value}' is never used`, "info");
            }

            this.lintRedundantIdentifier(_class);
        }
    }

    /* REDUNDANT_SYMBOL for a class or structure whose `/ symbol` repeats its name, e.g. `Vowels / Vowels` */
    lintRedundantIdentifier(item) {
        if (item.identifier !== item.name && item.identifier.value === item.name.value) {
            this.addDiagnostic(item.identifier, "REDUNDANT_SYMBOL", `'${item.name.value}' is already its own identifier by default`, "info");
        }
    }

    /* Shared logic for linting both syllable and word structures and each element inside them */
    lintStructures(structures, label) {
        /*
            Key: stringified structure elements
            Value: corresponding structure ast node
        */
        const seenElementLists = new Map();

        for (const structure of structures) {
            const key = this.elementsKey(structure.elements);
            const identicalStructure = seenElementLists.get(key);

            if (identicalStructure) this.addDiagnostic(structure.name, "IDENTICAL_STRUCTURE", `'${structure.name.value}' has the same elements as the ${label} '${identicalStructure.name.value}'`, "info");
            else seenElementLists.set(key, structure);

            this.lintRedundantIdentifier(structure);
            this.lintElements(structure.elements);
        }
    }

    /* Lints syllable structures and every element inside them */
    lintSyllables(syllables, references) {
        this.lintStructures(syllables, "syllable structure");

        for (const syllable of syllables) {
            if (!references.has(syllable.identifier.value)) {
                this.addDiagnostic(syllable.name, "UNUSED_SYLLABLE", `No word structure uses the syllable structure '${syllable.name.value}'`, "info");
            }
        }
    }

    /* Lints word structures and every element inside them */
    lintWords(words) {
        this.lintStructures(words, "word structure");

        /* An all-zero Words section is an INVALID_WEIGHT error instead */
        if (!this.allZeroWeights(words)) {
            for (const word of words) {
                if (word.weight.value === 0) this.addDiagnostic(word.weight, "ZERO_WEIGHT", `'${word.name.value}' has weight 0, so it is never chosen`, "warning");
            }
        }
    }

    /* Element checks: NEVER_GENERATED, ZERO_WEIGHT (alternatives), DUPLICATE_ALTERNATIVE, and the redundancy notes */
    lintElements(elements) {
        this.forEachElement(elements, (element) => {
            /* `?0` never generates the element, and `?1` always does */
            if (element.probability?.value === 0) this.addDiagnostic(element.optionalSpan, "NEVER_GENERATED", "A probability of 0 means this is never generated", "warning");
            else if (element.probability?.value === 1) this.addDiagnostic(element.optionalSpan, "REDUNDANT_OPTIONAL", "A probability of 1 means this is always generated, so it isn't optional", "info");

            switch (element.type) {
                case "GROUP": {
                    if (element.elements.length === 1) this.addDiagnostic(element, "SINGLE_ELEMENT_GROUP", "This group has only one element, so the parentheses aren't needed", "info");
                    break;
                } case "CHOICE": {
                    this.lintChoice(element);
                    break;
                } case "REPEAT": {
                    this.lintRepetition(element);
                    break;
                }
            }
        });
    }

    lintChoice(choice) {
        if (choice.alternatives.length === 1) this.addDiagnostic(choice, "SINGLE_ALTERNATIVE_CHOICE", "This choice has only one alternative", "info");

        /* An all-zero choice is an INVALID_WEIGHT error instead */
        if (!this.allZeroWeights(choice.alternatives)) {
            for (const alternative of choice.alternatives) {
                if (alternative.weight.value === 0) this.addDiagnostic(alternative.weight, "ZERO_WEIGHT", "This alternative has weight 0, so it is never chosen", "warning");
            }
        }

        /* Alternatives are compared by their elements only; weights are ignored */
        const seenAlternatives = new Set();
        for (const alternative of choice.alternatives) {
            const key = this.elementsKey(alternative.elements);

            if (seenAlternatives.has(key)) this.addDiagnostic(alternative, "DUPLICATE_ALTERNATIVE", "This alternative is the same as an earlier one in this choice", "warning");
            else seenAlternatives.add(key);
        }
    }

    lintRepetition(repeat) {
        const { min, max, shorthand, repetitionSpan } = repeat;

        /* `{0}` and `{0,0}` repeat the element zero times */
        if (min.value === 0 && max?.value === 0) this.addDiagnostic(repetitionSpan, "NEVER_GENERATED", "A repetition count of 0 means this is never generated", "warning");
        else if (min.value === 1 && max?.value === 1) this.addDiagnostic(repetitionSpan, "REDUNDANT_REPETITION", "Repeating exactly once is the same as not repeating", "info");
        else if (!shorthand && max === null && (min.value === 0 || min.value === 1)) {
            const symbol = min.value === 0 ? "*" : "+";
            this.addDiagnostic(repetitionSpan, "SHORTHAND_AVAILABLE", `\`{${min.value},}\` can be written as \`${symbol}\``, "info");
        }
    }

    /* A canonical string for a list of segmented ID tokens */
    idsKey(tokens) {
        return JSON.stringify(this.idsList(tokens));
    }

    idsList(tokens) {
        return tokens.map((token) => token.value);
    }

    /* Returns true if `needle` appears as a contiguous sequence inside `haystack` (both arrays of strings) */
    containsRun(haystack, needle) {
        for (let start = 0; start + needle.length <= haystack.length; start++) {
            if (needle.every((value, offset) => haystack[start + offset] === value)) return true;
        }

        return false;
    }

    /* NO_OP_RULE, DUPLICATE_RULE, SHADOWED_RULE, and UNREACHABLE_RULE */
    lintRules(ast) {
        const seenRules = new Set();

        for (const rule of ast.rules) {
            let key;

            if (rule.type === "REPLACE") {
                const input = this.idsKey(rule.input);
                const output = this.idsKey(rule.output);

                if (input === output) {
                    this.addDiagnostic(rule, "NO_OP_RULE", "This rule replaces its input with itself, so it does nothing", "info");
                }

                key = JSON.stringify([rule.type, input, output]);

                const overlapping = ast.rules.find((other) => other.type === "REPLACE" && other.input.length > rule.input.length && this.containsRun(this.idsList(other.input), JSON.parse(input)));
                if (overlapping) this.addDiagnostic(rule, "SHADOWED_RULE", `This rule input is already covered by the rule '${this.idsList(overlapping.input).join("")} > ${this.idsList(overlapping.output).join("")}'`, "warning");
            }

            if (rule.type === "REJECT") {
                const sequence = this.idsKey(rule.sequence);
                key = JSON.stringify([rule.type, sequence]);

                const shadowed = ast.rules.find((other) => other.type === "REJECT" && other.sequence.length < rule.sequence.length && this.containsRun(JSON.parse(sequence), this.idsList(other.sequence)));
                if (shadowed) this.addDiagnostic(rule, "SHADOWED_RULE", `This rule is already covered by the reject rule '${this.idsList(shadowed.sequence).join("")}!'`, "info");

                if (rule.sequence.length == 1) {
                    const rejectIdentifier = rule.sequence[0].value;
                    const isClass = ast.classes.some((c) => c.identifier.value === rejectIdentifier);

                    if (isClass) this.addDiagnostic(rule, "REJECTED_CLASS", `The rule ${rejectIdentifier}! rejects every member of the class ${rejectIdentifier} so none will ever be generated`, "warning");
                }
            }

            if (seenRules.has(key)) this.addDiagnostic(rule, "DUPLICATE_RULE", "This rule is the same as an earlier rule", "info");
            else seenRules.add(key);
        }

        /* Without any word structures nothing is producible, so every rule would be flagged. That case is covered by NO_WORDS / EMPTY_SECTION */
        if (ast.words.length > 0) {
            const producible = this.producibleSet(ast);

            for (const rule of ast.rules) {
                const segments = rule.type === "REPLACE" ? rule.input : rule.sequence;

                for (const segment of segments) {
                    const phonemes = this.phonemesOf(segment.value);

                    if (![...phonemes].some((phoneme) => producible.has(phoneme))) {
                        this.addDiagnostic(segment, "UNREACHABLE_RULE", `No word can produce '${segment.value}', so this rule never applies`, "info");
                    }
                }
            }
        }
    }

    /* The active state holds plain values, so tokens are unwrapped to their `.value` and source positions are removed */
    assignIds(ast) {
        /* Assign Phoneme IDs */
        this.state.phonemes = ast.phonemes.map((phoneme) => {
            const { character, transcription, ...barePhoneme } = this.stripSpan(phoneme);

            return { id: crypto.randomUUID(), ...barePhoneme, character: character.value, transcription: transcription.value };
        });

        /* Assign Class IDs */
        this.state.classes = ast.classes.map((_class) => {
            const { name, identifier, ...bareClass } = this.stripSpan(_class);

            return { id: crypto.randomUUID(), ...bareClass, name: name.value, identifier: identifier.value };
        });

        /* Assign Class Member IDs */
        for (const _class of this.state.classes) {
            _class.members = _class.members.map((member) => {
                const { name, weight, ...bareMember } = this.stripSpan(member);

                if (bareMember.type === "CLASS") bareMember.reference = this.state.classes.find((c) => c.identifier === name.value)?.id;
                else if (bareMember.type === "PHONEME") bareMember.reference = this.state.phonemes.find((p) => p.character === name.value)?.id;

                return { ...bareMember, weight: weight.value };
            });
        }

        /* Assign Syllable Structure and Element IDs */
        this.state.syllables = ast.syllables.map((syllable) => {
            const { name, identifier, elements, ...bareSyllable } = this.stripSpan(syllable);

            return { id: crypto.randomUUID(), ...bareSyllable, name: name.value, identifier: identifier.value, elements: elements.map((element) => this.assignElementIds(element)) };
        });

        /* Assign Word Structure and Element IDs */
        this.state.words = ast.words.map((word) => {
            const { name, identifier, elements, weight, ...bareWord } = this.stripSpan(word);

            return { id: crypto.randomUUID(), ...bareWord, name: name.value, identifier: identifier.value, weight: weight.value, elements: elements.map((element) => this.assignElementIds(element)) };
        });

        /* Assign Rule IDs */
        this.state.rules = ast.rules.map((rule) => {
            return { id: crypto.randomUUID(), ...this.assignElementIds(rule) };
        });
    }

    /* Find the ID of the phoneme or class an identifier string refers to */
    findPhonemeOrClassId(identifier) {
        return this.state.phonemes.find((p) => p.character === identifier)?.id ?? this.state.classes.find((c) => c.identifier === identifier)?.id;
    }

    /* Traverse an element and assign IDs to entries */
    assignElementIds(element) {
        const bareElement = this.unwrapNumbers(this.stripSpan(element));

        switch (bareElement.type) {
            case "ENTRY": {
                const { value, ...minimalElement } = bareElement;

                const reference = this.findPhonemeOrClassId(value.value)
                    ?? this.state.syllables?.find((s) => s.identifier === value.value)?.id;

                return { ...minimalElement, reference };
            } case "GROUP": {
                return { ...bareElement, elements: bareElement.elements.map((e) => this.assignElementIds(e)) };
            } case "CHOICE": {
                return { ...bareElement, alternatives: bareElement.alternatives.map((a) => this.assignElementIds(a)) };
            } case "ALTERNATIVE": {
                return { ...bareElement, weight: bareElement.weight.value, elements: bareElement.elements.map((e) => this.assignElementIds(e)) };
            } case "REPEAT": {
                return { ...bareElement, element: this.assignElementIds(bareElement.element) };
            } case "REPLACE": {
                const input = bareElement.input.map((token) => this.findPhonemeOrClassId(token.value));
                const output = bareElement.output.map((token) => this.findPhonemeOrClassId(token.value));

                return { ...bareElement, input, output };
            } case "REJECT": {
                const sequence = bareElement.sequence.map((token) => this.findPhonemeOrClassId(token.value));

                return { ...bareElement, sequence };
            } default: {
                throw new Error(`Unknown element type: ${bareElement.type}`);
            }
        }
    }
}

// import { WordGeneratorLexer } from "./lexers.js"
// import { WordGeneratorParser } from "./parsers.js"

// const lexer = new WordGeneratorLexer();
// const parser = new WordGeneratorParser();
// const analyzer = new WordGeneratorAnalyzer();

// const input = `
// Phonemes:
//     p t k q f s x h a e i o u m n r
// Classes:
//     Consonants / C = { m n r l S F }
//     Stops / S = { p t k q }
//     Fricatives / F = { f s x h }
//     Vowels / V = { a e i o u }
// `;

// const lexerResult = lexer.run(input);
// const parserResult = parser.run(lexerResult.tokens);
// const analyzerResult = analyzer.run(parserResult.ast);
// console.log(JSON.stringify(analyzerResult.state, null, 2));
// console.log(JSON.stringify(analyzerResult.diagnostics, null, 2));