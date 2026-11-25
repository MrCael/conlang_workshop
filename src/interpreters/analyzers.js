import { Trie, IdentifierError } from "./trie.js"

class Analyzer {
    constructor(_analyze) {
        this.analyze = this[_analyze];
        this.segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
        this.diagnostics = [];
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

    /* Hook for subclasses to clear per-run state */
    reset() {
        this.diagnostics = [];
    }

    run(ast) {
        this.reset();
        return { state: this.analyze(ast), diagnostics: this.diagnostics };
    }
}

/* Readable labels for structure types, used in diagnostic messages */
const TYPE_LABELS = {
    CLASS: "class",
    SYLLABLE: "syllable structure",
    WORD: "word structure",
    RULE: "rule"
};

/* Remove the source position fields from a node so they don't end up in the active state */
function stripSpan({ from, to, error, optionalSpan, repetitionSpan, ...rest }) {
    return rest;
}

/* Unwrap an element's number tokens (`?` probability, repetition min / max) back to plain numbers, or null if absent */
function unwrapNumbers(element) {
    const unwrapped = { ...element };

    if ("probability" in unwrapped) unwrapped.probability = unwrapped.probability?.value ?? null;
    if ("min" in unwrapped) unwrapped.min = unwrapped.min?.value ?? null;
    if ("max" in unwrapped) unwrapped.max = unwrapped.max?.value ?? null;

    return unwrapped;
}

export class WordGeneratorAnalyzer extends Analyzer {
    constructor() {
        super("analyzeWordGenerator");

        this.state = {};
    }

    reset() {
        super.reset();
        this.state = {};
    }

    analyzeWordGenerator(ast) {
        /* Check for duplicate identifiers */
        this.idTrie = new Trie();
        this.buildIdTrie(ast);

        /* Class Analysis */
        this.analyzeClassSemantics(ast);
        this.analyzeClassDependencies(ast.classes);

        /* Syllable Analysis */
        this.checkDuplicateNames(ast.syllables, "syllable structure");
        this.segmentStructure(ast.syllables, "SYLLABLE", ast);

        /* Word Analysis */
        this.checkDuplicateNames(ast.words, "word structure");
        this.segmentStructure(ast.words, "WORD", ast);

        /* Rule Analysis */
        this.segmentRules(ast);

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

                    if (!idValid) this.addDiagnostic(member.name, "INVALID_REFERENCE", `A class can't reference the ${TYPE_LABELS[invalidType]} '${memberName}'`);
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
                return { status: "FAILURE", code: "INVALID_REFERENCE", message: `A ${TYPE_LABELS[parentType]} can't reference the ${TYPE_LABELS[invalidType]} '${id}'` };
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
            case "RULE": {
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
    segmentRuleField(rule, field, ast) {
        const result = this.segmentIdentifiers(rule[field], "RULE", ast);

        if (result.status === "SUCCESS") rule[field] = result.references;
        else {
            this.addDiagnostic(rule[field], result.code, result.message);
            rule[field] = [];
        }
    }

    segmentRules(ast) {
        for (const rule of ast.rules) {
            if (rule.type === "REPLACE") {
                this.segmentRuleField(rule, "input", ast);
                this.segmentRuleField(rule, "output", ast);
            } else if (rule.type === "REJECT") {
                this.segmentRuleField(rule, "sequence", ast);
            } else throw new Error(`Invalid rule type: ${rule.type}`);
        }
    }

    /* The active state holds plain values, so tokens are unwrapped to their `.value` and source positions are removed */
    assignIds(ast) {
        /* Assign Phoneme IDs */
        this.state.phonemes = ast.phonemes.map((phoneme) => {
            const { character, transcription, ...barePhoneme } = stripSpan(phoneme);

            return { id: crypto.randomUUID(), ...barePhoneme, character: character.value, transcription: transcription.value };
        });

        /* Assign Class IDs */
        this.state.classes = ast.classes.map((_class) => {
            const { name, identifier, ...bareClass } = stripSpan(_class);

            return { id: crypto.randomUUID(), ...bareClass, name: name.value, identifier: identifier.value };
        });

        /* Assign Class Member IDs */
        for (const _class of this.state.classes) {
            _class.members = _class.members.map((member) => {
                const { name, weight, ...bareMember } = stripSpan(member);

                if (bareMember.type === "CLASS") bareMember.reference = this.state.classes.find((c) => c.identifier === name.value)?.id;
                else if (bareMember.type === "PHONEME") bareMember.reference = this.state.phonemes.find((p) => p.character === name.value)?.id;

                return { ...bareMember, weight: weight.value };
            });
        }

        /* Assign Syllable Structure and Element IDs */
        this.state.syllables = ast.syllables.map((syllable) => {
            const { name, identifier, elements, ...bareSyllable } = stripSpan(syllable);

            return { id: crypto.randomUUID(), ...bareSyllable, name: name.value, identifier: identifier.value, elements: elements.map((element) => this.assignElementIds(element)) };
        });

        /* Assign Word Structure and Element IDs */
        this.state.words = ast.words.map((word) => {
            const { name, identifier, elements, weight, ...bareWord } = stripSpan(word);

            return { id: crypto.randomUUID(), ...bareWord, name: name.value, identifier: identifier.value, weight: weight.value, elements: elements.map((element) => this.assignElementIds(element)) };
        });

        /* Assign Rule IDs */
        this.state.rules = ast.rules.map((rule) => {
            return { id: crypto.randomUUID(), ...this.assignElementIds(rule) };
        });
    }

    /* Find the ID of the phoneme or class an identifier string refers to */
    findPhonemeOrClassId(identifier) {
        return this.state.phonemes.find((p) => p.character === identifier)?.id
            ?? this.state.classes.find((c) => c.identifier === identifier)?.id;
    }

    /* Traverse an element and assign IDs to entries */
    assignElementIds(element) {
        const bareElement = unwrapNumbers(stripSpan(element));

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