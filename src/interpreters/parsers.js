/* Word Generator Parser Grammar */
/*
    wordGeneratorParser -> phonemes classes syllables words rules EOF

    phonemes -> PHONEMES COLON phonemeList | lambda
    phonemeList -> phoneme phonemeListBody | lambda
    phonemeListBody -> COMMA phoneme phonemeListBody | lambda
    phoneme -> ID symbol

    classes -> CLASSES COLON classList | lambda
    classList -> class classListBody | lambda
    classListBody -> COMMA class classListBody | lambda
    class -> ID symbol classBody
    classBody -> EQUALS LEFT_BRACE memberList RIGHT_BRACE | lambda

    memberList -> member memberListBody | lambda
    memberListBody -> COMMA member memberListBody | lambda
    member -> ID symbol weight

    symbol -> SLASH (ID | NUMBER) | lambda
    weight -> COLON number | lambda

    number -> NUMBER decimalPlaces denominator
    decimalPlaces -> PERIOD NUMBER | lambda
    denominator -> SLASH NUMBER decimalPlaces | lambda

    syllables -> SYLLABLES COLON syllableList | lambda
    syllableList -> 

    words -> WORDS COLON wordList | lambda
    wordList -> 

    rules -> RULES COLON ruleList | lambda
    ruleList -> 
*/

/* FIRST and FOLLOW Sets */
/*
    FIRST(wordGeneratorParser) = {PHONEMES, CLASSES, SYLLABLES, WORDS, RULES}
    FOLLOW(wordGeneratorParser) = {EOF}

    FIRST(phonemes) = {PHONEMES, lambda}
    FOLLOW(phonemes) = {CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(phonemeList) = {ID, lambda}
    FOLLOW(phonemeList) = {CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(phonemeListBody) = {COMMA, lambda}
    FOLLOW(phonemeListBody) = {CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(phoneme) = {ID}
    FOLLOW(phoneme) = {COMMA, CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(classes) = {CLASSES, lambda}
    FOLLOW(classes) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(classList) = {ID, lambda}
    FOLLOW(classList) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(classListBody) = {COMMA, lambda}
    FOLLOW(classListBody) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(class) = {ID}
    FOLLOW(class) = {COMMA, SYLLABLES, WORDS, RULES, EOF}

    FIRST(classBody) = {EQUALS, lambda}
    FOLLOW(classBody) = {COMMA, COLON, RIGHT_BRACE, SYLLABLES, WORDS, RULES, EOF}

    FIRST(memberList) = {ID, lambda}
    FOLLOW(memberList) = {RIGHT_BRACE}

    FIRST(memberListBody) = {COMMA, lambda}
    FOLLOW(memberListBody) = {RIGHT_BRACE}

    FIRST(member) = {ID}
    FOLLOW(member) = {COMMA, RIGHT_BRACE}

    FIRST(symbol) = {SLASH, lambda}
    FOLLOW(symbol) = {COMMA, EQUALS, COLON, RIGHT_BRACE, EOF}

    FIRST(weight) = {COLON, lambda}
    FOLLOW(weight) = {COMMA, RIGHT_BRACE}

    FIRST(number) = {NUMBER}
    FOLLOW(number) = {COMMA, RIGHT_BRACE}

    FIRST(decimalPlaces) = {PERIOD, lambda}
    FOLLOW(decimalPlaces) = {SLASH, COMMA, RIGHT_BRACE}

    FIRST(denominator) = {SLASH, lambda}
    FOLLOW(denominator) = {COMMA, RIGHT_BRACE}
*/

import { WordGeneratorLexer } from "./lexers.js";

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
    constructor(_lexer, _initialProduction) {
        this.lexer = _lexer;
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

    run(inputString) {
        this.tokens = new CustomIterator(this.lexer.run(inputString));
        return this.initialProduction();
    }
}

export class WordGeneratorParser extends Parser {
    constructor() {
        super(new WordGeneratorLexer(), "wordGeneratorParser");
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

            const phonemes = this.phonemeList();

            return phonemes;
        } else if (this.test("CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    phonemeList() {
        if (this.test("ID")) {
            const phonemes = [this.phoneme()];

            phonemes.push(...this.phonemeListBody());

            return phonemes;
        } else if (this.test("CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    phonemeListBody() {
        if (this.test("COMMA")) {
            this.tokens.next();

            const phonemes = [this.phoneme()];

            phonemes.push(...this.phonemeListBody());

            return phonemes;
        } else if (this.test("CLASSES", "SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    phoneme() {
        this.match("ID");
        const name = this.tokens.current.value;
        const lineNum = this.tokens.current.lineNum;
        const charNum = this.tokens.current.charNum;
        this.tokens.next();

        const symbol = this.symbol() ?? name;

        return { type: "PHONEME", name, symbol, lineNum, charNum };
    }

    classes() {
        if (this.test("CLASSES")) {
            this.tokens.next();

            this.match("COLON");
            this.tokens.next();

            const classes = this.classList();

            return classes;
        } else if (this.test("SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    classList() {
        if (this.test("ID")) {
            const classes = [this.class()];

            classes.push(...this.classListBody());

            return classes;
        } else if (this.test("SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    classListBody() {
        if (this.test("COMMA")) {
            this.tokens.next();

            const classes = [this.class()];

            classes.push(...this.classListBody());

            return classes;
        } else if (this.test("SYLLABLES", "WORDS", "RULES", "EOF")) return [];
        else this.error();
    }

    class() {
        this.match("ID");
        const name = this.tokens.current.value;
        const lineNum = this.tokens.current.lineNum;
        const charNum = this.tokens.current.charNum;
        this.tokens.next();

        const symbol = this.symbol() ?? name;
        const classBody = this.classBody();

        return { type: "CLASS", name, symbol, classBody, lineNum, charNum };
    }

    classBody() {
        if (this.test("EQUALS")) {
            this.tokens.next();
            this.match("LEFT_BRACE");
            this.tokens.next();

            const members = this.memberList();

            this.match("RIGHT_BRACE");
            this.tokens.next();

            return members;
        } else if (this.test("COMMA", "COLON", "RIGHT_BRACE", "SYLLABLES", "WORDS", "RULES", "EOF")) return null;
        else this.error();
    }

    memberList() {
        if (this.test("ID")) {
            const members = [this.member()];

            members.push(...this.memberListBody());

            return members;
        } else if (this.test("RIGHT_BRACE")) return [];
        else this.error();
    }

    memberListBody() {
        if (this.test("COMMA")) {
            this.tokens.next();

            const members = [this.member()];

            members.push(...this.memberListBody());

            return members;
        } else if (this.test("RIGHT_BRACE")) return [];
        else this.error();
    }

    member() {
        this.match("ID");
        const name = this.tokens.current.value;
        const lineNum = this.tokens.current.lineNum;
        const charNum = this.tokens.current.charNum;
        this.tokens.next();

        const symbol = this.symbol() ?? name;
        const weight = this.weight();

        return { type: "MEMBER", name, symbol, weight, lineNum, charNum };
    }

    symbol() {
        if (this.test("SLASH")) {
            this.tokens.next();

            this.match("ID", "NUMBER");
            const symbol = this.tokens.current.value;
            this.tokens.next();

            return symbol;
        } else if (this.test("COMMA", "EQUALS", "COLON", "RIGHT_BRACE", "EOF")) return null;
        else this.error();
    }

    weight() {
        if (this.test("COLON")) {
            this.tokens.next();

            return this.number();
        } else if (this.test("COMMA", "RIGHT_BRACE")) return 1;
        else this.error();
    }

    number() {
        this.match("NUMBER");
        const number = this.tokens.current.value;
        this.tokens.next();

        const numerator = Number(`${number}${this.decimalPlaces()}`);
        const denominator = this.denominator() ?? 1;

        return numerator / denominator;
    }

    decimalPlaces() {
        if (this.test("PERIOD")) {
            this.tokens.next();

            this.match("NUMBER");
            const decimalPlaces = this.tokens.current.value;
            this.tokens.next();

            return `.${decimalPlaces}`;
        } else if (this.test("SLASH", "COMMA", "RIGHT_BRACE")) return "";
        else this.error();
    }

    denominator() {
        if (this.test("SLASH")) {
            this.tokens.next();

            this.match("NUMBER");
            const number = this.tokens.current.value;
            this.tokens.next();

            const denominator = Number(`${number}${this.decimalPlaces()}`);
            if (denominator === 0) this.error("Denominator cannot be zero");

            return denominator;
        } else if (this.test("COMMA", "RIGHT_BRACE")) return null;
        else this.error();
    }

    syllables() {
        return [];
    }

    words() {
        return [];
    }

    rules() {
        return [];
    }
}

const parser = new WordGeneratorParser();

const ast = parser.run("Phonemes: p, t, k, f, s, ʃ/sh, c/ts\n\n\n Classes: Stops / S, Consonants / C = { Stops = { p, t, k } : 2, f : 3, s : 0.5/2, ʃ : 1 }");
console.log(JSON.stringify(ast, null, 2));