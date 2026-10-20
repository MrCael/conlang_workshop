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
    member -> ID distribution

    // Shared Syntax //

    symbol -> SLASH (ID | NUMBER) | lambda
    distribution -> COLON NUMBER | lambda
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
    optional -> QMARK distribution | lambda

    // Choices //

    choiceListTail -> SLASH alternative choiceListTail | lambda
    alternative -> element distribution

    // Word Structures //

    words -> WORDS COLON word wordListTail | lambda
    wordListTail -> comma word wordListTail | lambda
    word -> ID symbol EQUALS LEFT_BRACE element sequence RIGHT_BRACE distribution

    // Rules //

    rules -> RULES COLON ruleList | lambda
    ruleList -> lambda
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

    FIRST(distribution) = {COLON, lambda}
    FOLLOW(distribution) = {COMMA, ID, RIGHT_BRACE, FOLLOW(optional), FOLLOW(alternative), FOLLOW(word)}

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
    FOLLOW(sequence) = {RIGHT_BRACE, RIGHT_PAREN}

    // Structural Elements //

    FIRST(element) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(element) = {ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, FOLLOW(alternative)}

    FIRST(elementBase) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(elementBase) = {QMARK, LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, FOLLOW(alternative)}

    FIRST(group) = {LEFT_PAREN}
    FOLLOW(group) = {QMARK, LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, FOLLOW(alternative)}

    FIRST(choice) = {LEFT_BRACKET}
    FOLLOW(choice) = {QMARK, LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, FOLLOW(alternative)}

    FIRST(repetition) = {LEFT_BRACE, lambda}
    FOLLOW(repetition) = {ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, FOLLOW(alternative)}

    FIRST(optional) = {QMARK, lambda}
    FOLLOW(optional) = {LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, RIGHT_BRACE, RIGHT_PAREN, COLON, FOLLOW(alternative)}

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

    /* Display an error with the current line and character numbers. Defaults to an invalid token message */
    error(error = null) {
        const token = this.tokens.current;
        throw new Error(`Error at line ${token.lineNum} character ${token.charNum}: ${error ?? `Invalid token ${token.type}`}`);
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
        if (this.test("COMMA")) {
            this.tokens.next();

            return [this.phoneme(), ...this.phonemeListTail()];
        } else if (this.test("CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    phoneme() {
        this.match("ID");
        const character = this.tokens.current.value;
        const lineNum = this.tokens.current.lineNum;
        const charNum = this.tokens.current.charNum;
        this.tokens.next();

        const transcription = this.symbol() ?? character;

        return { character, transcription, lineNum, charNum };
    }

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
        if (this.test("COMMA")) {
            this.tokens.next();

            return [this.class(), ...this.classListTail()];
        } else if (this.test("SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    class() {
        this.match("ID");
        const name = this.tokens.current.value;
        const lineNum = this.tokens.current.lineNum;
        const charNum = this.tokens.current.charNum;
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

    memberListTail() {
        if (this.test("COMMA")) {
            this.tokens.next();

            return [this.member(), ...this.memberListTail()];
        } else if (this.test("RIGHT_BRACE")) return [];
        else this.error();
    }

    member() {
        this.match("ID");
        const name = this.tokens.current.value;
        const lineNum = this.tokens.current.lineNum;
        const charNum = this.tokens.current.charNum;
        this.tokens.next();

        return { name, weight: this.distribution(), lineNum, charNum };
    }

    symbol() {
        if (this.test("SLASH")) {
            this.tokens.next();

            this.match("ID", "NUMBER");
            const symbol = this.tokens.current.value;
            this.tokens.next();

            return symbol;
        } else if (this.test("COMMA", "EQUALS", "CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF")) return null;
        else this.error();
    }

    distribution() {
        if (this.test("COLON")) {
            this.tokens.next();

            this.match("NUMBER");
            const distribution = Number(this.tokens.current.value);
            this.tokens.next();

            return distribution;
        } else if (this.test("COMMA", "RIGHT_BRACE", "SLASH", "RIGHT_BRACKET", "RIGHT_PAREN", "LEFT_BRACE", "ID", "LEFT_PAREN", "LEFT_BRACKET", "COLON", "EOF")) return 1;
        else this.error();
    }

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
        if (this.test("COMMA")) {
            this.tokens.next();

            return [this.syllable(), ...this.syllableListTail()];
        } else if (this.test("WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    syllable() {
        if (this.test("ID")) {
            const name = this.tokens.current.value;
            this.tokens.next();

            const identifier = this.symbol() ?? name;

            this.match("EQUALS");
            this.tokens.next();

            this.match("LEFT_BRACE");
            this.tokens.next();

            const elements = [this.element(), ...this.sequence()];

            this.match("RIGHT_BRACE");
            this.tokens.next();

            return { name, identifier, elements };
        } else this.error();
    }

    sequence() {
        if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET")) return [this.element(), ...this.sequence()];
        else if (this.test("RIGHT_BRACE")) return [];
        else this.error();
    }

    element() {
        if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET")) {
            const element = this.elementBase();
            const repetition = this.repetition();

            if (repetition === null) return element;
            else return { type: "REPEAT", element, ...repetition };
        } else this.error();
    }

    elementBase() {
        if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET")) {
            if (this.test("ID")) {
                const value = this.tokens.current.value; /* Let another part of the program handle the targetId */
                this.tokens.next();

                return { type: "ENTRY", value, optional: false, probability: null };
            } else if (this.test("LEFT_PAREN")) return this.optional();
            else if (this.test("LEFT_BRACKET")) return this.choice();
        } else this.error();
    }

    /* Currently only one element can be optional at a time, consider changing this? */
    optional() {
        if (this.test("LEFT_PAREN")) {
            this.tokens.next();

            this.match("ID");
            const value = this.tokens.current.value; /* Let another part of the program handle the targetId */
            this.tokens.next();

            const probability = this.distribution();

            this.match("RIGHT_PAREN");
            this.tokens.next();

            return { type: "ENTRY", value, optional: true, probability };
        } else this.error();
    }
    
    choice() {
        if (this.test("LEFT_BRACKET")) {
            this.tokens.next();

            const alternatives = [this.alternative(), ...this.choiceListTail()];

            this.match("RIGHT_BRACKET");
            this.tokens.next();

            return { type: "CHOICE", alternatives, ...this.optional() };
        } else this.error();
    }

    repetition() {
        if (this.test("LEFT_BRACE")) {
            this.tokens.next();

            this.match("NUMBER");
            const min = Number(this.tokens.current.value);
            this.tokens.next();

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

            return { min, max, ...this.optional() };
        } else if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET", "COLON", "RIGHT_BRACE", "SLASH", "RIGHT_BRACKET")) return null;
        else this.error();
    }

    optional() {
        if (this.test("QMARK")) {
            this.tokens.next();

            return { optional: true, probability: this.distribution() };
        } else if (this.test("LEFT_BRACE", "ID", "LEFT_PAREN", "LEFT_BRACKET", "COLON", "RIGHT_BRACE", "SLASH", "RIGHT_BRACKET")) return { optional: false, probability: null };
        else this.error();
    }

    choiceListTail() {
        if (this.test("SLASH")) {
            this.tokens.next();

            return [this.alternative(), ...this.choiceListTail()];
        } else if (this.test("RIGHT_BRACKET")) return [];
        else this.error();
    }
    
    alternative() {
        if (this.test("ID", "LEFT_PAREN", "LEFT_BRACKET")) return { element: this.element(), weight: this.distribution() };
        else this.error();
    }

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
        if (this.test("COMMA")) {
            this.tokens.next();

            return [this.word(), ...this.wordListTail()];
        } else if (this.test("RULES", "EOF")) return [];
        else this.error();
    }

    word() {
        if (this.test("ID")) {
            this.match("ID");
            const name = this.tokens.current.value;
            this.tokens.next();

            const identifier = this.symbol() ?? name;

            this.match("EQUALS");
            this.tokens.next();

            this.match("LEFT_BRACE");
            this.tokens.next();

            const elements = [this.element(), ...this.sequence()];

            this.match("RIGHT_BRACE");
            this.tokens.next();

            return { name, identifier, elements, weight: this.distribution() };
        } else this.error();
    }

    rules() {
        return [];
    }
}

/* TODO: Refactor the grammar to make ? be the exclusive optionality syntax, and () be grouping syntax. */

import { WordGeneratorLexer } from "./lexers.js";

const testLexer = new WordGeneratorLexer();
const testParser = new WordGeneratorParser();

const input = `
Phonemes:
    p, t, k, q, a, e, i, o, u

Classes:
    Consonants / C = { p, t, k, q },
    Vowels / V = { a, e, i, o, u }

Syllables:
    Open / O = { C CV [C / V] (V) CVC{1, 2} [[CV / C] / C{1,}] }
`;

const tokens = testLexer.run(input);
const ast = testParser.run(tokens);
console.log(JSON.stringify(ast, null, 2));