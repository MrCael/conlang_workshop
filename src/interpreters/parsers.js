/* Word Generator Parser Grammar */
/*
    wordGeneratorParser -> phonemes classes syllables words rules

    // Phonemes //

    phonemes -> PHONEMES COLON phonemeList | lambda
    phonemeList -> phoneme phonemeListTail | lambda
    phonemeListTail -> comma phoneme phonemeListTail | lambda
    phoneme -> ID symbol

    // Classes //

    classes -> CLASSES COLON classList | lambda
    classList -> class classListTail | lambda
    classListTail -> class classListTail | lambda
    class -> ID symbol EQUALS LEFT_BRACE member memberListTail RIGHT_BRACE

    // Members //

    memberListTail -> comma member memberListTail | lambda
    member -> ID weight

    // Shared Syntax //

    symbol -> SLASH (ID | NUMBER) | lambda
    weight -> COLON NUMBER | lambda
    comma -> COMMA | lambda

    // Syllable Structures //

    syllables -> SYLLABLES COLON syllableList | lambda
    syllableList -> syllable syllableListTail | lambda
    syllableListTail -> syllable syllableListTail | lambda
    syllable -> ID symbol EQUALS LEFT_BRACE element sequence RIGHT_BRACE
    sequence -> element sequence | lambda

    // Structural Elements //

    element -> elementBase optional repetition
    elementBase -> ID | group | choice
    group -> LEFT_PAREN element sequence RIGHT_PAREN
    choice -> LEFT_BRACKET alternative choiceListTail RIGHT_BRACKET
    repetition -> LEFT_BRACE NUMBER repetitionRange RIGHT_BRACE optional | STAR optional | PLUS optional | lambda
    repetitionRange -> COMMA repetitionMax | lambda
    repetitionMax -> NUMBER | lambda
    optional -> QMARK (NUMBER) | lambda

    // Choices //

    choiceListTail -> SLASH alternative choiceListTail | lambda
    alternative -> element sequence weight

    // Word Structures //

    words -> WORDS COLON wordList | lambda
    wordList -> word wordListTail | lambda
    wordListTail -> word wordListTail | lambda
    word -> ID symbol EQUALS LEFT_BRACE element sequence RIGHT_BRACE weight

    // Rules //

    rules -> RULES COLON ruleList | lambda
    ruleList -> rule ruleListTail | lambda
    ruleListTail -> comma rule ruleListTail | lambda
    rule -> ID ruleBody
    ruleBody -> GREATER ID | BANG
*/

const sets = {
    wordGeneratorParser: {
        first: ["PHONEMES", "CLASSES", "SYLLABLES", "WORDS", "RULES"], /* lambda */
        follow: ["EOF"]
    },
    phonemes: {
        first: ["PHONEMES"], /* lambda */
        follow: ["CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    phonemeList: {
        first: ["ID"], /* lambda */
        follow: ["CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    phonemeListTail: {
        first: ["COMMA", "ID"], /* lambda */
        follow: ["CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    phoneme: {
        first: ["ID"],
        follow: ["COMMA", "ID", "CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    classes: {
        first: ["CLASSES"], /* lambda */
        follow: ["SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    classList: {
        first: ["ID"], /* lambda */
        follow: ["SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    classListTail: {
        first: ["ID"], /* lambda */
        follow: ["SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    class: {
        first: ["ID"],
        follow: ["ID", "SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    memberListTail: {
        first: ["COMMA", "ID"], /* lambda */
        follow: ["RIGHT_BRACE"]
    },
    member: {
        first: ["ID"],
        follow: ["COMMA", "ID", "RIGHT_BRACE"]
    },
    symbol: {
        first: ["SLASH"], /* lambda */
        follow: ["COMMA", "ID", "CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF", "EQUALS"]
    },
    weight: {
        first: ["COLON"], /* lambda */
        follow: ["COMMA", "ID", "RIGHT_BRACE", "LEFT_BRACE", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET", "RULES", "EOF"]
    },
    comma: {
        first: ["COMMA"], /* lambda */
        follow: ["ID"]
    },
    syllables: {
        first: ["SYLLABLES"], /* lambda */
        follow: ["WORDS", "RULES", "EOF"]
    },
    syllableList: {
        first: ["ID"], /* lambda */
        follow: ["WORDS", "RULES", "EOF"]
    },
    syllableListTail: {
        first: ["ID"], /* lambda */
        follow: ["WORDS", "RULES", "EOF"]
    },
    syllable: {
        first: ["ID"],
        follow: ["ID", "WORDS", "RULES", "EOF"]
    },
    sequence: {
        first: ["ID", "LEFT_PAREN", "LEFT_BRACKET"], /* lambda */
        follow: ["RIGHT_BRACE", "RIGHT_PAREN", "RIGHT_BRACKET", "SLASH", "COLON"]
    },
    element: {
        first: ["ID", "LEFT_PAREN", "LEFT_BRACKET"],
        follow: ["ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    elementBase: {
        first: ["ID", "LEFT_PAREN", "LEFT_BRACKET"],
        follow: ["QMARK", "LEFT_BRACE", "STAR", "PLUS", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    group: {
        first: ["LEFT_PAREN"],
        follow: ["QMARK", "LEFT_BRACE", "STAR", "PLUS", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    choice: {
        first: ["LEFT_BRACKET"],
        follow: ["QMARK", "LEFT_BRACE", "STAR", "PLUS", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    repetition: {
        first: ["LEFT_BRACE", "STAR", "PLUS"], /* lambda */
        follow: ["ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    repetitionRange: {
        first: ["COMMA"],
        follow: ["RIGHT_BRACE"]
    },
    repetitionMax: {
        first: ["NUMBER"],
        follow: ["RIGHT_BRACE"]
    },
    optional: {
        first: ["QMARK"], /* lambda */
        follow: ["LEFT_BRACE", "STAR", "PLUS", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    choiceListTail: {
        first: ["SLASH"], /* lambda */
        follow: ["RIGHT_BRACKET"]
    },
    alternative: {
        first: ["ID", "LEFT_PAREN", "LEFT_BRACKET"],
        follow: ["SLASH", "RIGHT_BRACKET"]
    },
    words: {
        first: ["WORDS"],
        follow: ["RULES", "EOF"]
    },
    wordList: {
        first: ["ID"], /* lambda */
        follow: ["RULES", "EOF"]
    },
    wordListTail: {
        first: ["ID"], /* lambda */
        follow: ["RULES", "EOF"]
    },
    word: {
        first: ["ID"],
        follow: ["ID", "RULES", "EOF"]
    },
    rules: {
        first: ["RULES"], /* lambda */
        follow: ["EOF"]
    },
    ruleList: {
        first: ["ID"], /* lambda */
        follow: ["EOF"]
    },
    ruleListTail: {
        first: ["COMMA", "ID"], /* lambda */
        follow: ["EOF"]
    },
    rule: {
        first: ["ID"],
        follow: ["COMMA", "ID", "EOF"]
    },
    ruleBody: {
        first: ["GREATER", "BANG"],
        follow: ["ID", "EOF"]
    }
};

/* Source text for each fixed token type, used to make diagnostic messages readable */
const tokenSymbols = {
    PHONEMES: "Phonemes",
    CLASSES: "Classes",
    SYLLABLES: "Syllables",
    WORDS: "Words",
    RULES: "Rules",
    COLON: ":",
    SEMICOLON: ";",
    COMMA: ",",
    PERIOD: ".",
    EQUALS: "=",
    SLASH: "/",
    BANG: "!",
    GREATER: ">",
    PLUS: "+",
    STAR: "*",
    QMARK: "?",
    LEFT_BRACE: "{",
    RIGHT_BRACE: "}",
    LEFT_BRACKET: "[",
    RIGHT_BRACKET: "]",
    LEFT_PAREN: "(",
    RIGHT_PAREN: ")"
};

/* Descriptions for token types that don't have a single fixed spelling */
const tokenDescriptions = { ID: "an identifier", NUMBER: "a number", EOF: "end of input" };

/* Return a readable name for a token type, e.g. "EQUALS" -> "`=`" */
function describeTokenType(tokenType) {
    if (tokenType in tokenSymbols) return `\`${tokenSymbols[tokenType]}\``;
    return tokenDescriptions[tokenType] ?? tokenType;
}

function concatArrays(...arrays) {
    return [...new Set(arrays.flat())];
}

export class CustomIterator {
    constructor(_collection = []) {
        this.iterator = Iterator.from(_collection);
        this.next();
    }

    next() {
        this.current = this.iterator.next().value;
    }
}

/*
    Number of terminals that must be matched successfully after an error before new errors are reported
    A single match isn't enough: recovery can resume on a token that looks like the start of an item but is really leftover from the broken one
*/
const RECOVERY_MATCHES = 2;

/*
    Section headings in the order they must appear, with the AST key and production that parses each one
    Headings are strong recovery points: error recovery never skips past one
*/
const SECTIONS = [
    { heading: "PHONEMES", key: "phonemes" },
    { heading: "CLASSES", key: "classes" },
    { heading: "SYLLABLES", key: "syllables" },
    { heading: "WORDS", key: "words" },
    { heading: "RULES", key: "rules" }
];

const SECTION_HEADINGS = SECTIONS.map((section) => section.heading);

/* List tails whose items make up a whole section. Any section heading ends these lists */
const SECTION_LIST_TAILS = new Set(["phonemeListTail", "classListTail", "syllableListTail", "wordListTail", "ruleListTail"]);

export class Parser {
    constructor(_initialProduction) {
        this.initialProduction = this[_initialProduction];
        this.tokens = new CustomIterator();
        this.previousToken = null;
        this.recoveryMatchesLeft = 0;
        this.errorCount = 0;
        this.diagnostics = [];
    }

    /* Consume the current token, remembering it as the last consumed token for span calculations */
    advance() {
        this.previousToken = this.tokens.current;
        this.tokens.next();
    }

    /* Return true if the current token is a section heading */
    atSectionHeading() {
        return this.test(...SECTION_HEADINGS);
    }

    /* Skip tokens until one of the given types, a section heading, or EOF */
    skipUntil(tokenTypes) {
        while (!this.test(...tokenTypes, ...SECTION_HEADINGS, "EOF")) {
            this.previousToken = this.tokens.current;
            this.tokens.next();
        }
    }

    
    // synchronize(productionName) {
    //     this.skipUntil(sets[productionName].follow);
    // }


    /* Report an unexpected token, skip to a token that can follow the production, and return a safe default so the parent can continue */
    recover(productionName, expected, fallback) {
        this.addDiagnostic("UNEXPECTED_TOKEN", expected);

        /* Panic-mode recovery: skip tokens until one that can follow the given production (or a section heading, or EOF) */
        this.skipUntil(sets[productionName].follow);

        return fallback;
    }

    /*
        Recovery for list productions: report the unexpected token, then skip only until the next list item (a token in the first set) or the end of the list (a token in the follow set)
        If another item follows, keep parsing the list so errors in later items are still reported. Otherwise end the list
        This always makes progress: the unexpected token is in neither set, so at least one token is skipped before retrying
    */
    recoverList(first, follow, retry) {
        this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(first, follow));
        this.skipUntil([...first, ...follow]);

        return this.test(...first) ? retry() : [];
    }

    /*
        Shared implementation for list tails of the form: listTail -> [separator] item listTail | lambda
        - productionName: key in `sets` for the list tail
        - parseItem: parses one item
        - separator: token type between items, or null for whitespace-separated lists
        - separatorRequired: whether items must be separated (true) or the separator is optional (false)
        A separator must always be followed by another item, so `a,,` and trailing separators are errors
    */
    listTail(productionName, parseItem, separator = null, separatorRequired = false) {
        const { first, follow } = sets[productionName];
        const itemFirst = first.filter((tokenType) => tokenType !== separator);
        const tail = () => this.listTail(productionName, parseItem, separator, separatorRequired);

        if (separator !== null && this.test(separator)) {
            this.advance();
            return [parseItem(), ...tail()];
        }

        if (!separatorRequired && this.test(...itemFirst)) return [parseItem(), ...tail()];
        if (this.test(...follow)) return [];
        if (SECTION_LIST_TAILS.has(productionName) && this.atSectionHeading()) return []; /* Out-of-order headings are reported by wordGeneratorParser */
        return this.recoverList(first, follow, tail);
    }

    /*
        Shared implementation for the optional item list of a section: list -> item listTail | lambda
        A section may be empty, so its heading can be followed directly by another heading or EOF
        A list can't start with a separator, so `Phonemes: , p` is still an error
    */
    sectionList(productionName, parseItem, parseTail) {
        const { first, follow } = sets[productionName];

        if (this.test(...first)) return [parseItem(), ...parseTail()];
        if (this.test(...follow) || this.atSectionHeading()) return []; /* Out-of-order headings are reported by wordGeneratorParser */
        return this.recoverList(first, follow, () => this.sectionList(productionName, parseItem, parseTail));
    }

    /* Mark a node as malformed if any syntax error was found since `errorsBefore` (including suppressed ones) */
    flagErrors(node, errorsBefore) {
        if (this.errorCount > errorsBefore) node.error = true;
        return node;
    }

    /* A placeholder for a required node that could not be parsed */
    errorNode() {
        return { type: "ERROR", ...this.emptySpan() };
    }

    /*
        Return the position bounds of a node that started at `from` and ends at the last consumed token
        Call this after the node's final advance(). If the node consumed nothing, the range is zero-width
    */
    span(from) {
        return { from, to: this.previousToken?.to ?? from };
    }

    /* Return a zero-width position directly after the last consumed token (used for empty / lambda nodes) */
    emptySpan() {
        const position = this.previousToken?.to ?? this.tokens.current.from;
        return { from: position, to: position };
    }

    /*
        This function is used when a terminal is expected
        On success, consumes and returns the token
        On failure, reports a zero-width MISSING_TOKEN diagnostic directly after the last consumed token and treats the token as missing: nothing is consumed and a zero-width placeholder token is returned
    */
    match(...tokenTypes) {
        if (!this.test(...tokenTypes)) {
            this.addDiagnostic("MISSING_TOKEN", tokenTypes, null, true);
            return { value: "", ...this.emptySpan(), error: true };
        }

        const token = this.getToken();
        this.advance();

        /*
            Each successfully matched terminal counts toward ending error recovery (see RECOVERY_MATCHES)
            Tokens consumed through test() + advance() (optional pieces like `:` or `?`) don't count, since a stray token can be mistaken for one
        */
        if (this.recoveryMatchesLeft > 0) this.recoveryMatchesLeft--;

        return token;
    }

    /* This function is used to decide what grammar production to choose */
    test(...tokenTypes) {
        /* Return true if at least one of the provided token types match the current token type */
        return [...tokenTypes].some((tokenType) => tokenType === this.getTokenType());
    }

    /* Return the position bounds of the current token */
    getTokenPosition() {
        const token = this.tokens.current;
        return { from: token.from, to: token.to };
    }

    /* Return the value of the current token */
    getTokenValue() {
        return this.tokens.current.value;
    }

    /* Return the value and position of the current token */
    getToken() {
        const token = this.tokens.current;
        return { value: token.value, from: token.from, to: token.to };
    }

    /* Return the type of the current token */
    getTokenType() {
        return this.tokens.current.type;
    }

    /* Convert a NUMBER token's string value to a number, keeping its span */
    numberToken(token) {
        return { ...token, value: Number(token.value) };
    }

    /*
        Add a diagnostic for the current token
        If the input ended unexpectedly or a token is missing (`missing` is true), the diagnostic is a zero-width marker placed directly after the last consumed token instead of on the current token (or the end of the document)
    */
    addDiagnostic(code, expected, message = null, missing = false) {
        /* Count every error, even suppressed ones, so malformed nodes can be flagged (see flagErrors) */
        this.errorCount++;

        /* Suppress cascading errors until the parser has successfully matched a few tokens again */
        if (this.recoveryMatchesLeft > 0) return;
        this.recoveryMatchesLeft = RECOVERY_MATCHES;

        const isEOF = this.getTokenType() === "EOF";
        const position = isEOF || missing ? this.emptySpan() : this.getTokenPosition();
        const actual = this.getTokenValue();

        this.diagnostics.push({
            ...position,
            severity: "error",
            code: isEOF ? "UNEXPECTED_EOF" : code,
            message: message ?? this.formatMessage(isEOF, actual, expected, missing),
            actual,
            expected,
            source: "PARSER"
        });
    }

    /* Build a readable diagnostic message from the expected token types and the actual token value */
    formatMessage(isEOF, actual, expected = [], missing = false) {
        const expectedText = expected.map(describeTokenType).join(", ");
        const actualText = isEOF ? "end of input" : `\`${actual}\``;

        if (expected.length === 0) return `Unexpected ${actualText}`;
        if (missing && !isEOF) return `Missing ${expected.length > 1 ? "one of " : ""}${expectedText} before ${actualText}`;
        return `Expected ${expected.length > 1 ? "one of " : ""}${expectedText} but found ${actualText}`;
    }

    /* Runs parser */
    run(tokenList) {
        /* Undefined tokens were already reported by the lexer, so skip them instead of reporting them again */
        this.tokens = new CustomIterator(tokenList.filter((token) => token.type !== "UNDEFINED"));
        this.diagnostics = [];
        this.previousToken = null;
        this.recoveryMatchesLeft = 0;
        this.errorCount = 0;
        return { ast: this.initialProduction(), diagnostics: this.diagnostics };
    }
}

export class WordGeneratorParser extends Parser {
    constructor() {
        super("wordGeneratorParser");
    }

    /*
        Parses sections in a loop so that a section heading is always a recovery point
        Sections must appear once each, in order. An out-of-order or duplicate heading is reported, but its section is still parsed so errors inside it are found, and its items are appended to the matching AST list
    */
    wordGeneratorParser() {
        const ast = { ...Object.fromEntries(SECTIONS.map((section) => [section.key, []])), sections: [], end: 0 };
        let lastSectionIndex = -1;
        const seenSections = new Set();

        while (!this.test("EOF")) {
            /* Junk outside any section: report it and skip to the next heading */
            if (!this.atSectionHeading()) {
                this.addDiagnostic("UNEXPECTED_TOKEN", SECTION_HEADINGS);
                this.skipUntil([]);
                continue;
            }

            /* We are at a section heading, so find the heading that matches the current token type */
            const sectionIndex = SECTIONS.findIndex((section) => section.heading === this.getTokenType());
            const { heading, key } = SECTIONS[sectionIndex];

            /* A heading is a fresh start: always report problems with it, and errors inside its section */
            this.recoveryMatchesLeft = 0;

            if (seenSections.has(heading)) {
                this.addDiagnostic("UNEXPECTED_SECTION", null, `Duplicate ${describeTokenType(heading)} section`);
            } else if (sectionIndex < lastSectionIndex) {
                this.addDiagnostic("UNEXPECTED_SECTION", null, `The ${describeTokenType(heading)} section must come before the ${describeTokenType(SECTIONS[lastSectionIndex].heading)} section`);
            }

            this.recoveryMatchesLeft = 0;
            seenSections.add(heading);
            lastSectionIndex = Math.max(lastSectionIndex, sectionIndex);

            /* Record each heading with its item count, so the analyzer can point at the heading of an empty section */
            const headingToken = this.getToken();
            const items = this[key](); /* Run the production for the current section */

            ast.sections.push({ heading: headingToken, key, count: items.length });
            ast[key].push(...items);
        }

        /* The position of the end of the document, for diagnostics about something missing from the whole document */
        ast.end = this.tokens.current.from;

        return ast;
    }

    /* Phonemes */

    phonemes() {
        if (this.test("PHONEMES")) {
            this.advance();

            this.match("COLON");

            return this.phonemeList();
        } else if (this.test(...sets.phonemes.follow)) return [];
        else return this.recover("phonemes", concatArrays(sets.phonemes.first, sets.phonemes.follow), []);
    }

    phonemeList() {
        return this.sectionList("phonemeList", () => this.phoneme(), () => this.phonemeListTail());
    }

    phonemeListTail() {
        return this.listTail("phonemeListTail", () => this.phoneme(), "COMMA");
    }

    phoneme() {
        const errorsBefore = this.errorCount;
        const character = this.match("ID");

        const transcription = this.symbol() ?? character;

        return this.flagErrors({ character, transcription, ...this.span(character.from) }, errorsBefore);
    }

    /* Classes */

    classes() {
        if (this.test("CLASSES")) {
            this.advance();

            this.match("COLON");

            return this.classList();
        } else if (this.test(...sets.classes.follow)) return [];
        else return this.recover("classes", concatArrays(sets.classes.first, sets.classes.follow), []);
    }

    classList() {
        return this.sectionList("classList", () => this.class(), () => this.classListTail());
    }

    classListTail() {
        return this.listTail("classListTail", () => this.class());
    }

    class() {
        const errorsBefore = this.errorCount;
        const name = this.match("ID");
        const identifier = this.symbol() ?? name;

        this.match("EQUALS");
        this.match("LEFT_BRACE");

        const members = [this.member(), ...this.memberListTail()];

        this.match("RIGHT_BRACE");

        return this.flagErrors({ name, identifier, members, ...this.span(name.from) }, errorsBefore);
    }

    /* Members */

    memberListTail() {
        return this.listTail("memberListTail", () => this.member(), "COMMA");
    }

    member() {
        const name = this.match("ID");
        const weight = this.weight();

        return { name, weight, ...this.span(name.from) };
    }

    /* Shared Syntax */

    symbol() {
        if (this.test("SLASH")) {
            this.advance();

            const symbol = this.match("ID", "NUMBER");

            return symbol;
        }

        /* Optional: an unexpected token is left for the parent production to report with a more specific message */
        return null;
    }

    weight() {
        if (this.test("COLON")) {
            this.advance();

            const weight = this.match("NUMBER");

            return { ...weight, value: Number(weight.value) };
        }

        /*
            Optional: an omitted weight is a zero-width node directly after the last consumed token
            An unexpected token is left for the parent production to report with a more specific message
        */
        return { value: 1, ...this.emptySpan() };
    }

    /* Syllables */

    syllables() {
        if (this.test("SYLLABLES")) {
            this.advance();

            this.match("COLON");

            return this.syllableList();
        } else if (this.test(...sets.syllables.follow)) return [];
        else return this.recover("syllables", concatArrays(sets.syllables.first, sets.syllables.follow), []);
    }

    syllableList() {
        return this.sectionList("syllableList", () => this.syllable(), () => this.syllableListTail());
    }

    syllableListTail() {
        return this.listTail("syllableListTail", () => this.syllable());
    }

    syllable() {
        const errorsBefore = this.errorCount;
        const name = this.match("ID");
        const identifier = this.symbol() ?? name;

        this.match("EQUALS");
        this.match("LEFT_BRACE");

        const elements = [this.element(), ...this.sequence(["RIGHT_BRACE"])];

        this.match("RIGHT_BRACE");

        return this.flagErrors({ name, identifier, elements, ...this.span(name.from) }, errorsBefore);
    }

    /*
        `closers` are the tokens that can end the sequence in the current context (e.g. `}` in a syllable, `)` in a group)
        Using them instead of the global follow set keeps error messages and recovery specific to where the sequence appears
    */
    sequence(closers) {
        if (this.test(...sets.sequence.first)) return [this.element(), ...this.sequence(closers)];
        else if (this.test(...closers)) return [];
        else return this.recoverList(sets.sequence.first, closers, () => this.sequence(closers));
    }

    /* Structural Elements */

    element() {
        if (this.test(...sets.element.first)) {
            const { from } = this.getTokenPosition();

            /* The base element's span covers the element and its optional marker, but not a following repetition */
            const element = { ...this.elementBase(), ...this.optional() };
            Object.assign(element, this.span(from));

            const repetition = this.repetition();

            if (repetition === null) return element;
            else return { type: "REPEAT", element, ...repetition, ...this.span(from) };
        } else return this.recover("element", sets.element.first, this.errorNode());
    }

    elementBase() {
        if (this.test("ID")) {
            const value = this.match("ID");

            return { type: "ENTRY", value, from: value.from, to: value.to };
        } else if (this.test("LEFT_PAREN")) return this.group();
        else if (this.test("LEFT_BRACKET")) return this.choice();
        else return this.recover("elementBase", sets.elementBase.first, this.errorNode());
    }

    group() {
        const { from } = this.match("LEFT_PAREN");

        const elements = [this.element(), ...this.sequence(["RIGHT_PAREN"])];

        this.match("RIGHT_PAREN");

        return { type: "GROUP", elements, ...this.span(from) };
    }

    choice() {
        const { from } = this.match("LEFT_BRACKET");

        const alternatives = [this.alternative(), ...this.choiceListTail()];

        this.match("RIGHT_BRACKET");

        return { type: "CHOICE", alternatives, ...this.span(from) };
    }

    /*
        `min` and `max` are number tokens ({ value: Number, from, to }), and `max` is null when the repetition is unbounded
        `repetitionSpan` covers the whole repetition marker: `{` through `}`, or the `*` / `+` token
        `*` and `+` are shorthand for `{0,}` and `{1,}`. Their `min` token spans the shorthand token, and `shorthand` marks them so they aren't suggested as shorthands
    */
    repetition() {
        if (this.test("LEFT_BRACE")) {
            const { from } = this.getTokenPosition();
            this.advance();

            const min = this.numberToken(this.match("NUMBER"));
            const max = this.repetitionRange(min);

            this.match("RIGHT_BRACE");

            const repetitionSpan = this.span(from);

            return { min, max, repetitionSpan, ...this.optional() };
        } else if (this.test("STAR", "PLUS")) {
            const isStar = this.test("STAR");
            const shorthandToken = this.getToken();
            this.advance();

            const min = { value: isStar ? 0 : 1, from: shorthandToken.from, to: shorthandToken.to };
            const repetitionSpan = { from: shorthandToken.from, to: shorthandToken.to };

            return { min, max: null, shorthand: true, repetitionSpan, ...this.optional() };
        }

        /* Optional: an unexpected token is left for the parent production to report with a more specific message */
        return null;
    }

    repetitionRange(min) {
        if (this.test(...sets.repetitionRange.first)) {
            this.advance();

            return this.repetitionMax();
        } else if (this.test(...sets.repetitionRange.follow)) return min;
        else return this.recover("repetitionRange", sets.repetitionRange.first, min);
    }

    repetitionMax() {
        if (this.test(...sets.repetitionMax.first)) {
            const max = this.numberToken(this.getToken());
            this.advance();

            return max;
        } else if (this.test(...sets.repetitionMax.follow)) return null;
        else return this.recover("repetitionMax", sets.repetitionMax.first, null);
    }

    /*
        `probability` is a number token ({ value: Number, from, to }), or null if no number follows the `?`
        `optionalSpan` covers the `?` through the number, or is null if there is no `?`
    */
    optional() {
        if (this.test("QMARK")) {
            const { from } = this.getTokenPosition();
            this.advance();

            /* Consider separating this into a dedicated production */
            let probability = null;
            if (this.test("NUMBER")) {
                probability = this.numberToken(this.getToken());
                this.advance();
            }

            return { optional: true, probability, optionalSpan: this.span(from) };
        }

        /* Optional: an unexpected token is left for the parent production to report with a more specific message */
        return { optional: false, probability: null, optionalSpan: null };
    }

    /* Choices */

    choiceListTail() {
        return this.listTail("choiceListTail", () => this.alternative(), "SLASH", true);
    }
    
    alternative() {
        if (this.test(...sets.alternative.first)) {
            const { from } = this.getTokenPosition();

            const elements = [this.element(), ...this.sequence(["COLON", "SLASH", "RIGHT_BRACKET"])];
            const weight = this.weight();

            return { type: "ALTERNATIVE", elements, weight, ...this.span(from) };
        } else return this.recover("alternative", sets.alternative.first, this.errorNode());
    }

    /* Words */

    words() {
        if (this.test("WORDS")) {
            this.advance();

            this.match("COLON");

            return this.wordList();
        } else if (this.test(...sets.words.follow)) return [];
        else return this.recover("words", concatArrays(sets.words.first, sets.words.follow), []);
    }

    wordList() {
        return this.sectionList("wordList", () => this.word(), () => this.wordListTail());
    }

    wordListTail() {
        return this.listTail("wordListTail", () => this.word());
    }

    word() {
        const errorsBefore = this.errorCount;
        const name = this.match("ID");
        const identifier = this.symbol() ?? name;

        this.match("EQUALS");
        this.match("LEFT_BRACE");

        const elements = [this.element(), ...this.sequence(["RIGHT_BRACE"])];

        this.match("RIGHT_BRACE");

        const weight = this.weight();

        return this.flagErrors({ name, identifier, elements, weight, ...this.span(name.from) }, errorsBefore);
    }

    /* Rules */

    rules() {
        if (this.test("RULES")) {
            this.advance();

            this.match("COLON");

            return this.ruleList();
        } else if (this.test(...sets.rules.follow)) return [];
        else return this.recover("rules", concatArrays(sets.rules.first, sets.rules.follow), []);
    }

    ruleList() {
        return this.sectionList("ruleList", () => this.rule(), () => this.ruleListTail());
    }

    ruleListTail() {
        return this.listTail("ruleListTail", () => this.rule(), "COMMA");
    }

    rule() {
        const errorsBefore = this.errorCount;
        const sequence = this.match("ID");
        const body = this.ruleBody();

        if (body.type === "REPLACE") return this.flagErrors({ type: body.type, input: sequence, output: body.output, ...this.span(sequence.from) }, errorsBefore);
        else return this.flagErrors({ ...body, sequence, ...this.span(sequence.from) }, errorsBefore);
    }

    ruleBody() {
        if (this.test("GREATER")) {
            this.advance();

            const output = this.match("ID");

            return { type: "REPLACE", output };
        } else if (this.test("BANG")) {
            this.advance();

            return { type: "REJECT" };
        }
        else return this.recover("ruleBody", sets.ruleBody.first, { type: "ERROR" });
    }
}

// import { WordGeneratorLexer } from "./lexers.js";

// const testLexer = new WordGeneratorLexer();
// const testParser = new WordGeneratorParser();

// const input = `
// Phonemes:
//     p, t, k, q, a, e, i, o,,
// Classes:
//     Consonants / C = { p, t, k, q },
//     Vowels / V = { a, e, i, o, u }

// Syllables:
//     Open / O = { CV }
// `;

// const lexerResult = testLexer.run(input);
// const parserResult = testParser.run(lexerResult.tokens);
// console.log(JSON.stringify(parserResult.ast, null, 2));
// console.log(JSON.stringify(parserResult.diagnostics, null, 2));