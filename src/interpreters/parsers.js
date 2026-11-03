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

/* FIRST and FOLLOW Sets */
/*
    FIRST(wordGeneratorParser) = {PHONEMES, CLASSES, SYLLABLES, WORDS, RULES, lambda}
    FOLLOW(wordGeneratorParser) = {EOF}

    // Phonemes //

    FIRST(phonemes) = {PHONEMES, lambda}
    FOLLOW(phonemes) = {CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(phonemeListTail) = {COMMA, ID, lambda}
    FOLLOW(phonemeListTail) = {CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(phoneme) = {ID}
    FOLLOW(phoneme) = {COMMA, ID, CLASSES, SYLLABLES, WORDS, RULES, EOF}

    // Classes //

    FIRST(classes) = {CLASSES, lambda}
    FOLLOW(classes) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(classListTail) = {COMMA, ID, lambda}
    FOLLOW(classListTail) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(class) = {ID}
    FOLLOW(class) = {COMMA, ID, SYLLABLES, WORDS, RULES, EOF}

    // Members //

    FIRST(memberListTail) = {COMMA, ID, lambda}
    FOLLOW(memberListTail) = {RIGHT_BRACE}

    FIRST(member) = {ID}
    FOLLOW(member) = {COMMA, ID, RIGHT_BRACE}

    // Shared Syntax //

    FIRST(symbol) = {SLASH, lambda}
    FOLLOW(symbol) = {COMMA, ID, CLASSES, SYLLABLES, WORDS, RULES, EOF, EQUALS}

    FIRST(weight) = {COLON, lambda}
    FOLLOW(weight) = {COMMA, ID, RIGHT_BRACE, LEFT_BRACE, LEFT_PAREN, LEFT_BRACKET, RIGHT_PAREN, COLON, SLASH, RIGHT_BRACKET, RULES, EOF}

    FIRST(comma) = {COMMA, lambda}
    FOLLOW(comma) = {ID}

    // Syllable Structures //

    FIRST(syllables) = {SYLLABLES, lambda}
    FOLLOW(syllables) = {WORDS, RULES, EOF}
    
    FIRST(syllableListTail) = {COMMA, ID, lambda}
    FOLLOW(syllableListTail) = {WORDS, RULES, EOF}

    FIRST(syllable) = {ID}
    FOLLOW(syllable) = {COMMA, ID, WORDS, RULES, EOF}

    FIRST(sequence) = {ID, LEFT_PAREN, LEFT_BRACKET, lambda}
    FOLLOW(sequence) = {RIGHT_BRACE, RIGHT_PAREN, RIGHT_BRACKET, SLASH, COLON}

    // Structural Elements //

    FIRST(element) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(element) = {ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, SLASH, RIGHT_BRACKET}

    FIRST(elementBase) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(elementBase) = {QMARK, LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, SLASH, RIGHT_BRACKET}

    FIRST(group) = {LEFT_PAREN}
    FOLLOW(group) = {QMARK, LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, SLASH, RIGHT_BRACKET}

    FIRST(choice) = {LEFT_BRACKET}
    FOLLOW(choice) = {QMARK, LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, SLASH, RIGHT_BRACKET}

    FIRST(repetition) = {LEFT_BRACE, lambda}
    FOLLOW(repetition) = {ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, SLASH, RIGHT_BRACKET}

    FIRST(optional) = {QMARK, lambda}
    FOLLOW(optional) = {LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, SLASH, RIGHT_BRACKET}

    // Choices //

    FIRST(choiceListTail) = {SLASH, lambda}
    FOLLOW(choiceListTail) = {RIGHT_BRACKET}

    FIRST(alternative) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(alternative) = {SLASH, RIGHT_BRACKET}

    // Word Structures //

    FIRST(words) = {WORDS}
    FOLLOW(words) = {RULES, EOF}

    FIRST(wordListTail) = {COMMA, ID, lambda}
    FOLLOW(wordListTail) = {RULES, EOF}

    FIRST(word) = {ID}
    FOLLOW(word) = {COMMA, ID, RULES, EOF}

    // Rules //

    FIRST(rules) = {RULES, lambda}
    FOLLOW(rules) = {EOF}

    FIRST(ruleListTail) = {COMMA, ID, lambda}
    FOLLOW(ruleListTail) = {EOF}

    FIRST(rule) = {ID}
    FOLLOW(rule) = {COMMA, ID, EOF}

    FIRST(ruleBody) = {GREATER, BANG}
    FOLLOW(ruleBody) = {COMMA, ID, EOF}
*/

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
    }

    /* This function is used to test the token when a terminal is expected */
    match(...tokenTypes) {
        /* Throw an error if no provided token types match the current token type */
        if ([...tokenTypes].every((tokenType) => tokenType !== this.tokens.current.type)) this.error();
    }

    /* This function is used to decide what grammar production to choose */
    test(...tokenTypes) {
        /* Return true if at least one of the provided token types match the current token type */
        return [...tokenTypes].some((tokenType) => tokenType === this.tokens.current.type);
    }

    /* Return the lineNum and charNum of the current token */
    getTokenPosition() {
        const token = this.tokens.current;
        return { lineNum: token.lineNum, charNum: token.charNum };
    }

    /* Display an error with the current line and character numbers. Defaults to an invalid token message */
    error(error = null) {
        const { lineNum, charNum } = this.getTokenPosition();
        throw new Error(`Error at line ${lineNum} character ${charNum}: ${error ?? `Invalid token ${this.tokens.current.type}`}`);
    }

    run(tokenList) {
        this.tokens = new CustomIterator(tokenList);
        return this.initialProduction();
    }
}

export class WordGeneratorParser extends Parser {
    constructor() {
        super("wordGeneratorParser");
    }

    wordGeneratorParser() {
        if (this.test("PHONEMES", "CLASSES", "SYLLABLES", "WORDS", "RULES")) {
            return { phonemes: this.phonemes(), classes: this.classes(), syllables: this.syllables(), words: this.words(), rules: this.rules() };
        } else if (this.test("EOF")) return;
        else this.error();
    }

    /* Phonemes */

    phonemes() {
        if (this.test("PHONEMES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.phoneme(), ...this.phonemeListTail()];
        } else if (this.test("CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    phonemeListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.phoneme(), ...this.phonemeListTail()];
        else if (this.test("CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    phoneme() {
        this.match("ID");
        const character = this.tokens.current.value;
        const { lineNum, charNum } = this.getTokenPosition();
        this.tokens.next();

        const transcription = this.symbol() ?? character;

        return { character, transcription, lineNum, charNum };
    }

    /* Classes */

    classes() {
        if (this.test("CLASSES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.class(), ...this.classListTail()];
        } else if (this.test("SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    classListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.class(), ...this.classListTail()];
        else if (this.test("SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    class() {
        this.match("ID");
        const name = this.tokens.current.value;
        const { lineNum, charNum } = this.getTokenPosition();
        this.tokens.next();

        const identifier = this.symbol() ?? name;

        this.match("EQUALS");
        this.tokens.next();

        this.match("LEFT_BRACE");
        this.tokens.next();

        const members = [this.member(), ...this.memberListTail()];

        this.match("RIGHT_BRACE");
        this.tokens.next();

        return { name, identifier, members, lineNum, charNum };
    }

    /* Members */

    memberListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.member(), ...this.memberListTail()];
        else if (this.test("RIGHT_BRACE")) return [];
        else this.error();
    }

    member() {
        this.match("ID");
        const name = this.tokens.current.value;
        const { lineNum, charNum } = this.getTokenPosition();
        this.tokens.next();

        return { name, weight: this.weight(), lineNum, charNum };
    }

    /* Shared Syntax */

    symbol() {
        if (this.test("SLASH")) {
            this.tokens.next();

            this.match("ID", "NUMBER");
            const symbol = this.tokens.current.value;
            this.tokens.next();

            return symbol;
        } else if (this.test("COMMA", "ID", "CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF", "EQUALS")) return null;
        else this.error();
    }

    weight() {
        if (this.test("COLON")) {
            this.tokens.next();

            this.match("NUMBER");
            const weight = Number(this.tokens.current.value);
            this.tokens.next();

            return weight;
        } else if (this.test("COMMA", "ID", "RIGHT_BRACE", "LEFT_BRACE", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET", "RULES", "EOF")) {
            return 1;
        } else this.error();
    }

    /* Syllables */

    syllables() {
        if (this.test("SYLLABLES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.syllable(), ...this.syllableListTail()];
        } else if (this.test("WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    syllableListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.syllable(), ...this.syllableListTail()];
        else if (this.test("WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    syllable() {
        if (this.test("ID")) {
            const name = this.tokens.current.value;
            const { lineNum, charNum } = this.getTokenPosition();
            this.tokens.next();

            const identifier = this.symbol() ?? name;

            this.match("EQUALS");
            this.tokens.next();

            this.match("LEFT_BRACE");
            this.tokens.next();

            const elements = [this.element(), ...this.sequence()];

            this.match("RIGHT_BRACE");
            this.tokens.next();

            return { name, identifier, elements, lineNum, charNum };
        } else this.error();
    }

    sequence() {
        if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET")) return [this.element(), ...this.sequence()];
        else if (this.test("RIGHT_BRACE", "RIGHT_PAREN", "RIGHT_BRACKET", "SLASH", "COLON")) return [];
        else this.error();
    }

    /* Structural Elements */

    element() {
        if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET")) {
            const element = { ...this.elementBase(), ...this.optional() };
            const repetition = this.repetition();

            if (repetition === null) return element;
            else return { type: "REPEAT", element, ...repetition };
        } else this.error();
    }

    elementBase() {
        if (this.test("ID")) {
            const value = this.tokens.current.value;
            const { lineNum, charNum } = this.getTokenPosition();
            this.tokens.next();

            return { type: "ENTRY", value, lineNum, charNum };
        } else if (this.test("LEFT_PAREN")) return this.group();
        else if (this.test("LEFT_BRACKET")) return this.choice();
        else this.error();
    }

    group() {
        if (this.test("LEFT_PAREN")) {
            const { lineNum, charNum } = this.getTokenPosition();
            this.tokens.next();

            const elements = [this.element(), ...this.sequence()];

            this.match("RIGHT_PAREN");
            this.tokens.next();

            return { type: "GROUP", elements, lineNum, charNum };
        } else this.error();
    }
    
    choice() {
        if (this.test("LEFT_BRACKET")) {
            const { lineNum, charNum } = this.getTokenPosition();
            this.tokens.next();

            const alternatives = [this.alternative(), ...this.choiceListTail()];

            this.match("RIGHT_BRACKET");
            this.tokens.next();

            return { type: "CHOICE", alternatives, lineNum, charNum };
        } else this.error();
    }

    repetition() {
        if (this.test("LEFT_BRACE")) {
            const { lineNum, charNum } = this.getTokenPosition();
            this.tokens.next();

            this.match("NUMBER");
            const min = Number(this.tokens.current.value);
            this.tokens.next();

            /* Consider separating the following into separate productions */
            let max = min;

            if (this.test("COMMA")) {
                this.tokens.next();

                max = null;

                if (this.test("NUMBER")) {
                    max = Number(this.tokens.current.value);
                    this.tokens.next();

                }
            }

            this.match("RIGHT_BRACE");
            this.tokens.next();

            return { min, max, ...this.optional(), lineNum, charNum };
        } else if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET")) return null;
        else this.error();
    }

    optional() {
        if (this.test("QMARK")) {
            this.tokens.next();

            /* Consider separating this into a dedicated production */
            let probability = null;
            if (this.test("NUMBER")) {
                probability = Number(this.tokens.current.value);
                this.tokens.next();
            }

            return { optional: true, probability };
        } else if (this.test("LEFT_BRACE", "ID", "LEFT_PAREN", "LEFT_BRACKET", "RIGHT_BRACE", "RIGHT_PAREN", "COLON", "SLASH", "RIGHT_BRACKET")) {
            return { optional: false, probability: null };
        } else this.error();
    }

    /* Choices */

    choiceListTail() {
        if (this.test("SLASH")) {
            this.tokens.next();

            return [this.alternative(), ...this.choiceListTail()];
        } else if (this.test("RIGHT_BRACKET")) return [];
        else this.error();
    }
    
    alternative() {
        if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET")) return { type: "ALTERNATIVE", elements: [this.element(), ...this.sequence()], weight: this.weight() };
        else this.error();
    }

    /* Words */

    words() {
        if (this.test("WORDS")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.word(), ...this.wordListTail()];
        } else if (this.test("RULES", "EOF")) return [];
        else this.error();
    }

    wordListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.word(), ...this.wordListTail()];
        else if (this.test("RULES", "EOF")) return [];
        else this.error();
    }

    word() {
        if (this.test("ID")) {
            this.match("ID");
            const name = this.tokens.current.value;
            const { lineNum, charNum } = this.getTokenPosition();
            this.tokens.next();

            const identifier = this.symbol() ?? name;

            this.match("EQUALS");
            this.tokens.next();

            this.match("LEFT_BRACE");
            this.tokens.next();

            const elements = [this.element(), ...this.sequence()];

            this.match("RIGHT_BRACE");
            this.tokens.next();

            return { name, identifier, elements, weight: this.weight(), lineNum, charNum };
        } else this.error();
    }

    /* Rules */

    rules() {
        if (this.test("RULES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            return [this.rule(), ...this.ruleListTail()];
        } else if (this.test("EOF")) return [];
        else this.error();
    }

    ruleListTail() {
        if (this.test("COMMA")) this.tokens.next();

        if (this.test("ID")) return [this.rule(), ...this.ruleListTail()];
        else if (this.test("RULES", "EOF")) return [];
        else this.error();
    }

    rule() {
        if (this.test("ID")) {
            const value = this.tokens.current.value;
            const { lineNum, charNum } = this.getTokenPosition();
            this.tokens.next();

            const body = this.ruleBody();
            
            if (body.type === "REPLACE") return { ...body, input: value, lineNum, charNum };
            else return { ...body, sequence: value, lineNum, charNum };
        } else this.error();
    }

    ruleBody() {
        if (this.test("GREATER")) {
            this.tokens.next();

            this.test("ID");
            const output = this.tokens.current.value;
            this.tokens.next();

            return { type: "REPLACE", output};
        } else if (this.test("BANG")) {
            this.tokens.next();

            return { type: "REJECT" };
        } else this.error();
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