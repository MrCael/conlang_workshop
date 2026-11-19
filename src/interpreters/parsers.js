/* Word Generator Parser Grammar */
/*
    wordGeneratorParser -> phonemes classes syllables words rules

    // Phonemes //

    phonemes -> PHONEMES COLON phoneme phonemeListTail | lambda
    phonemeListTail -> comma phoneme phonemeListTail | lambda
    phoneme -> ID symbol

    // Classes //

    classes -> CLASSES COLON class classListTail | lambda
    classListTail -> comma class classListTail | lambda
    class -> ID symbol EQUALS LEFT_BRACE member memberListTail RIGHT_BRACE

    // Members //

    memberListTail -> comma member memberListTail | lambda
    member -> ID weight

    // Shared Syntax //

    symbol -> SLASH (ID | NUMBER) | lambda
    weight -> COLON NUMBER | lambda
    comma -> COMMA | lambda

    // Syllable Structures //

    syllables -> SYLLABLES COLON syllable syllableListTail | lambda
    syllableListTail -> comma syllable syllableListTail | lambda
    syllable -> ID symbol EQUALS LEFT_BRACE element sequence RIGHT_BRACE
    sequence -> element sequence | lambda

    // Structural Elements //

    element -> elementBase optional repetition
    elementBase -> ID | group | choice
    group -> LEFT_PAREN element sequence RIGHT_PAREN
    choice -> LEFT_BRACKET alternative choiceListTail RIGHT_BRACKET
    repetition -> LEFT_BRACE NUMBER repetitionRange RIGHT_BRACE optional | lambda
    repetitionRange -> NUMBER repetitionMax | lambda
    repetitionMax -> NUMBER | lambda
    optional -> QMARK (NUMBER) | lambda

    // Choices //

    choiceListTail -> SLASH alternative choiceListTail | lambda
    alternative -> element sequence weight

    // Word Structures //

    words -> WORDS COLON word wordListTail | lambda
    wordListTail -> comma word wordListTail | lambda
    word -> ID symbol EQUALS LEFT_BRACE element sequence RIGHT_BRACE weight

    // Rules //

    rules -> RULES COLON rule ruleListTail | lambda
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
    classListTail: {
        first: ["COMMA", "ID"], /* lambda */
        follow: ["SYLLABLES", "WORDS", "RULES", "EOF"]
    },
    class: {
        first: ["ID"],
        follow: ["COMMA", "ID", "SYLLABLES", "WORDS", "RULES", "EOF"]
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
    syllableListTail: {
        first: ["COMMA", "ID"], /* lambda */
        follow: ["WORDS", "RULES", "EOF"]
    },
    syllable: {
        first: ["ID"],
        follow: ["COMMA", "ID", "WORDS", "RULES", "EOF"]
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
        follow: ["QMARK", "LEFT_BRACE", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    group: {
        first: ["LEFT_PAREN"],
        follow: ["QMARK", "LEFT_BRACE", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    choice: {
        first: ["LEFT_BRACKET"],
        follow: ["QMARK", "LEFT_BRACE", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    repetition: {
        first: ["LEFT_BRACE"], /* lambda */
        follow: ["ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
    },
    optional: {
        first: ["QMARK"], /* lambda */
        follow: ["LEFT_BRACE", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET"]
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
    wordListTail: {
        first: ["COMMA", "ID"], /* lambda */
        follow: ["RULES", "EOF"]
    },
    word: {
        first: ["ID"],
        follow: ["COMMA", "ID", "RULES", "EOF"]
    },
    rules: {
        first: ["RULES"], /* lambda */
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
        follow: ["COMMA", "ID", "EOF"]
    }
};

function concatArrays(arrays) {
    return arrays.reduce((acc, curr) => [...new Set([...acc, ...curr])], []);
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

export class Parser {
    constructor(_initialProduction) {
        this.initialProduction = this[_initialProduction];
        this.tokens = new CustomIterator();
        this.diagnostics = [];
    }

    /* This function is used to test the token when a terminal is expected */
    match(...tokenTypes) {
        /* Add diagnostic if the current token type is not in the list of expected token types */
        if ([...tokenTypes].every((tokenType) => tokenType !== this.getTokenType())) {
            this.addDiagnostic("UNEXPECTED_TOKEN", this.getTokenValue(), tokenTypes);
        }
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

    /* Return the type of the current token */
    getTokenType() {
        return this.tokens.current.type;
    }

    /* Display an error with the current token position bounds. Defaults to an invalid token message */
    addDiagnostic(code, expected) {
        this.diagnostics.push({ ...this.getTokenPosition(), severity: "ERROR", code, actual: this.getTokenValue(), expected, source: "PARSER" });
    }

    /* Runs parser */
    run(tokenList) {
        this.tokens = new CustomIterator(tokenList);
        return { ast: this.initialProduction(), diagnostics: this.diagnostics };
    }
}

export class WordGeneratorParser extends Parser {
    constructor() {
        super("wordGeneratorParser");
    }

    wordGeneratorParser() {
        if (this.test(...sets.wordGeneratorParser.first)) {
            return { phonemes: this.phonemes(), classes: this.classes(), syllables: this.syllables(), words: this.words(), rules: this.rules() };
        } else if (this.test(...sets.wordGeneratorParser.follow)) return;
        else this.addDiagnostic("UNEXPECTED_TOKEN", sets.wordGeneratorParser.first);
    }

    /* Phonemes */

    phonemes() {
        if (this.test("PHONEMES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.phoneme(), ...this.phonemeListTail()];
        } else if (this.test(...sets.phonemes.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.phonemes.first, sets.phonemes.follow));
    }

    phonemeListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.phoneme(), ...this.phonemeListTail()];
        else if (this.test(...sets.phonemeListTail.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.phonemeListTail.first, sets.phonemeListTail.follow));
    }

    phoneme() {
        this.match("ID");
        const character = this.getTokenValue();
        const { from } = this.getTokenPosition();
        this.tokens.next();

        const transcription = this.symbol() ?? character;
        const { to } = this.getTokenPosition();
        this.tokens.next();

        return { character, transcription, from, to };
    }

    /* Classes */

    classes() {
        if (this.test("CLASSES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.class(), ...this.classListTail()];
        } else if (this.test(...sets.classes.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.classes.first, sets.classes.follow));
    }

    classListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.class(), ...this.classListTail()];
        else if (this.test(...sets.classListTail.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.classListTail.first, sets.classListTail.follow));
    }

    class() {
        this.match("ID");
        const name = this.getTokenValue();
        const { from } = this.getTokenPosition();
        this.tokens.next();

        const identifier = this.symbol() ?? name;
        this.tokens.next();

        this.match("EQUALS");
        this.tokens.next();

        this.match("LEFT_BRACE");
        this.tokens.next();

        const members = [this.member(), ...this.memberListTail()];

        this.match("RIGHT_BRACE");
        const { to } = this.getTokenPosition();
        this.tokens.next();

        return { name, identifier, members, from, to };
    }

    /* Members */

    memberListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.member(), ...this.memberListTail()];
        else if (this.test(...sets.memberListTail.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.memberListTail.first, sets.memberListTail.follow));
    }

    member() {
        this.match("ID");
        const name = this.getTokenValue();
        const { from } = this.getTokenPosition();
        this.tokens.next();

        const weight = this.weight();
        const { to } = this.getTokenPosition();
        this.tokens.next();

        return { name, weight, from, to };
    }

    /* Shared Syntax */

    symbol() {
        if (this.test("SLASH")) {
            this.tokens.next();

            this.match("ID", "NUMBER");
            const symbol = this.getTokenValue();

            return symbol;
        } else if (this.test(...sets.symbol.follow)) return null;
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.symbol.first, sets.symbol.follow));
    }

    weight() {
        if (this.test("COLON")) {
            this.tokens.next();

            this.match("NUMBER");
            const weight = Number(this.getTokenValue());

            return weight;
        } else if (this.test(...sets.weight.follow)) return 1;
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.weight.first, sets.weight.follow));
    }

    /* Syllables */

    syllables() {
        if (this.test("SYLLABLES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.syllable(), ...this.syllableListTail()];
        } else if (this.test(...sets.syllables.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.syllables.first, sets.syllables.follow));
    }

    syllableListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.syllable(), ...this.syllableListTail()];
        else if (this.test(...sets.syllableListTail.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.syllableListTail.first, sets.syllableListTail.follow));
    }

    syllable() {
        this.match("ID");
        const name = this.getTokenValue();
        const { from } = this.getTokenPosition();
        this.tokens.next();

        const identifier = this.symbol() ?? name;
        this.tokens.next();

        this.match("EQUALS");
        this.tokens.next();

        this.match("LEFT_BRACE");
        this.tokens.next();

        const elements = [this.element(), ...this.sequence()];

        this.match("RIGHT_BRACE");
        const { to } = this.getTokenPosition();
        this.tokens.next();

        return { name, identifier, elements, from, to };
    }

    sequence() {
        if (this.test(...sets.sequence.first)) return [this.element(), ...this.sequence()];
        else if (this.test(...sets.sequence.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.sequence.first, sets.sequence.follow));
    }

    /* Structural Elements */

    element() {
        if (this.test(...sets.element.first)) {
            const { from } = this.getTokenPosition();
            const element = { ...this.elementBase(), ...this.optional() };
            const repetition = this.repetition();
            const { to } = this.getTokenPosition(); /* This might capture an index past where it should */

            if (repetition === null) return { ...element, from , to };
            else return { type: "REPEAT", element, ...repetition, from, to };
        } else this.addDiagnostic("UNEXPECTED_TOKEN", sets.element.first);
    }

    elementBase() {
        if (this.test("ID")) {
            const value = this.getTokenValue();
            this.tokens.next();

            return { type: "ENTRY", value };
        } else if (this.test("LEFT_PAREN")) return this.group();
        else if (this.test("LEFT_BRACKET")) return this.choice();
        else this.addDiagnostic("UNEXPECTED_TOKEN", sets.elementBase.first);
    }

    group() {
        this.match("LEFT_PAREN");
        this.tokens.next();

        const elements = [this.element(), ...this.sequence()];

        this.match("RIGHT_PAREN");
        this.tokens.next();

        return { type: "GROUP", elements };
    }
    
    choice() {
        this.match("LEFT_BRACKET")
        this.tokens.next();

        const alternatives = [this.alternative(), ...this.choiceListTail()];

        this.match("RIGHT_BRACKET");
        this.tokens.next();

        return { type: "CHOICE", alternatives };
    }

    repetition() {
        if (this.test("LEFT_BRACE")) {
            this.tokens.next();

            this.match("NUMBER");
            const min = Number(this.getTokenValue());
            this.tokens.next();

            /* Consider separating the following into separate productions */
            let max = min;

            if (this.test("COMMA")) {
                this.tokens.next();

                max = null;

                if (this.test("NUMBER")) {
                    max = Number(this.getTokenValue());
                    this.tokens.next();

                }
            }

            this.match("RIGHT_BRACE");
            this.tokens.next();

            return { min, max, ...this.optional() };
        } else if (this.test(...sets.repetition.follow)) return null;
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.repetition.first, sets.repetition.follow));
    }

    optional() {
        if (this.test("QMARK")) {
            this.tokens.next();

            /* Consider separating this into a dedicated production */
            let probability = null;
            if (this.test("NUMBER")) {
                probability = Number(this.getTokenValue());
                this.tokens.next();
            }

            return { optional: true, probability };
        } else if (this.test(...sets.optional.follow)) return { optional: false, probability: null };
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.optional.first, sets.optional.follow));
    }

    /* Choices */

    choiceListTail() {
        if (this.test("SLASH")) {
            this.tokens.next();

            return [this.alternative(), ...this.choiceListTail()];
        } else if (this.test(...sets.choiceListTail.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.choiceListTail.first, sets.choiceListTail.follow));
    }
    
    alternative() {
        if (this.test(...sets.alternative.first)) {
            const { from } = this.getTokenPosition();
            const elements = [this.element(), ...this.sequence()];

            const weight = this.weight();
            const { to } = this.getTokenPosition();
            this.tokens.next();

            return { type: "ALTERNATIVE", elements, weight, from, to };
        } else this.addDiagnostic("UNEXPECTED_TOKEN", sets.alternative.first);
    }

    /* Words */

    words() {
        if (this.test("WORDS")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.word(), ...this.wordListTail()];
        } else if (this.test(...sets.words.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.words.first, sets.words.follow));
    }

    wordListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.word(), ...this.wordListTail()];
        else if (this.test(...sets.wordListTail.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.wordListTail.first, sets.wordListTail.follow));
    }

    word() {
        this.match("ID");
        const name = this.getTokenValue();
        const { from } = this.getTokenPosition();
        this.tokens.next();

        const identifier = this.symbol() ?? name;
        this.tokens.next();

        this.match("EQUALS");
        this.tokens.next();

        this.match("LEFT_BRACE");
        this.tokens.next();

        const elements = [this.element(), ...this.sequence()];

        this.match("RIGHT_BRACE");
        this.tokens.next();

        const weight = this.weight();
        const { to } = this.getTokenPosition();
        this.tokens.next();

        return { name, identifier, elements, weight, from, to };
    }

    /* Rules */

    rules() {
        if (this.test("RULES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.rule(), ...this.ruleListTail()];
        } else if (this.test(...sets.rules.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.rules.first, sets.rules.follow));
    }

    ruleListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.rule(), ...this.ruleListTail()];
        else if (this.test(...sets.ruleListTail.follow)) return [];
        else this.addDiagnostic("UNEXPECTED_TOKEN", concatArrays(sets.ruleListTail.first, sets.ruleListTail.follow));
    }

    rule() {
        this.match("ID")
        const value = this.getTokenValue();
        const { from } = this.getTokenPosition();
        this.tokens.next();

        const body = this.ruleBody();
        const { to } = this.getTokenPosition();
        this.tokens.next();
        
        if (body.type === "REPLACE") return { type: body.type, input: value, output: body.output, from, to };
        else return { ...body, sequence: value, from, to };
    }

    ruleBody() {
        if (this.test("GREATER")) {
            this.tokens.next();

            this.test("ID");
            const output = this.getTokenValue();

            return { type: "REPLACE", output};
        } else if (this.test("BANG")) return { type: "REJECT" };
        else this.addDiagnostic("UNEXPECTED_TOKEN", sets.ruleBody.first);
    }
}

// import { WordGeneratorLexer } from "./lexers.js";

// const testLexer = new WordGeneratorLexer();
// const testParser = new WordGeneratorParser();

// const input = `
// Phonemes:
//     p, t, k, q, a, e, i, o, u

// Classes:
//     Consonants / C = { p, t, k, q },
//     Vowels / V = { a, e, i, o, u }

// Syllables:
//     Open / O = { C }
// Rules:
//     mn > mm, qi! td !
// `;

// const tokens = testLexer.run(input);
// const ast = testParser.run(tokens);
// console.log(JSON.stringify(ast, null, 2));