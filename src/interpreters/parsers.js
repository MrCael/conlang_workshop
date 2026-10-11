/* Word Generator Parser Grammar */
/*
    wordGeneratorParser -> phonemes classes syllables words rules

    // Phonemes //

    phonemes -> PHONEMES COLON phonemeList | lambda
    phonemeList -> phoneme phonemeListTail
    phonemeListTail -> COMMA phoneme phonemeListTail | lambda
    phoneme -> ID symbol

    // Classes //

    classes -> CLASSES COLON classList | lambda
    classList -> class classListTail
    classListTail -> COMMA class classListTail | lambda
    class -> ID symbol EQUALS LEFT_BRACE memberList RIGHT_BRACE

    // Members //

    memberList -> member memberListTail
    memberListTail -> COMMA member memberListTail | lambda
    member -> ID weight

    // Shared Syntax //

    symbol -> SLASH (ID | NUMBER) | lambda
    weight -> COLON fraction | lambda
    fraction -> NUMBER denominator
    denominator -> SLASH NUMBER | lambda

    // Syllable Structures //

    syllables -> SYLLABLES COLON syllableList | lambda
    syllableList -> syllable syllableListTail
    syllableListTail -> COMMA syllable syllableListTail | lambda
    syllable -> ID symbol EQUALS LEFT_BRACE element sequence RIGHT_BRACE
    sequence -> element sequence | lambda

    // Structural Elements //

    element -> elementBase repetition
    elementBase -> ID | optional | choice
    optional -> LEFT_PAREN ID probability RIGHT_PAREN        // Only one element can be optional at a time
    choice -> LEFT_BRACKET choiceList RIGHT_BRACKET optionalSuffix
    repetition -> LEFT_BRACE NUMBER repetitionRange RIGHT_BRACE optionalSuffix | lambda
    repetitionRange -> COMMA upperBound | lambda
    upperBound -> NUMBER | lambda
    optionalSuffix -> QMARK probability | lambda

    // Choices //

    choiceList -> alternative choiceListTail
    choiceListTail -> SLASH alternative choiceListTail | lambda
    alternative -> element weight
    probability -> COLON NUMBER | lambda       // Cannot give probability 0 or 1 because the optional would be redundant at that point

    // Word Structures //

    words -> WORDS COLON wordList | lambda
    wordList -> word wordListTail
    wordListTail -> COMMA word wordListTail | lambda
    word -> ID symbol EQUALS LEFT_BRACE element sequence RIGHT_BRACE weight // The sequence in this production can include syllable structures while those in syllable structures cannot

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

    FIRST(phonemeList) = {ID}
    FOLLOW(phonemeList) = {CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(phonemeListTail) = {COMMA, lambda}
    FOLLOW(phonemeListTail) = {CLASSES, SYLLABLES, WORDS, RULES, EOF}

    FIRST(phoneme) = {ID}
    FOLLOW(phoneme) = {COMMA, CLASSES, SYLLABLES, WORDS, RULES, EOF}

    // Classes //

    FIRST(classes) = {CLASSES, lambda}
    FOLLOW(classes) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(classList) = {ID}
    FOLLOW(classList) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(classListTail) = {COMMA, lambda}
    FOLLOW(classListTail) = {SYLLABLES, WORDS, RULES, EOF}

    FIRST(class) = {ID}
    FOLLOW(class) = {COMMA, SYLLABLES, WORDS, RULES, EOF}

    // Members //

    FIRST(memberList) = {ID}
    FOLLOW(memberList) = {RIGHT_BRACE}

    FIRST(memberListTail) = {COMMA, lambda}
    FOLLOW(memberListTail) = {RIGHT_BRACE}

    FIRST(member) = {ID}
    FOLLOW(member) = {COMMA, RIGHT_BRACE}

    // Shared Syntax //

    FIRST(symbol) = {SLASH, lambda}
    FOLLOW(symbol) = {COMMA, CLASSES, SYLLABLES, WORDS, RULES, EOF, EQUALS}

    FIRST(weight) = {COLON, lambda}
    FOLLOW(weight) = {COMMA, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    FIRST(fraction) = {NUMBER}
    FOLLOW(fraction) = {COMMA, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    FIRST(denominator) = {SLASH, lambda}
    FOLLOW(denominator) = {COMMA, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    // Syllable Structures //

    FIRST(syllables) = {SYLLABLES, lambda}
    FOLLOW(syllables) = {WORDS, RULES, EOF}

    FIRST(syllableList) = {ID}
    FOLLOW(syllableList) = {WORDS, RULES, EOF}
    
    FIRST(syllableListTail) = {COMMA, lambda}
    FOLLOW(syllableListTail) = {WORDS, RULES, EOF}

    FIRST(syllable) = {ID}
    FOLLOW(syllable) = {WORDS, RULES, EOF}

    FIRST(sequence) = {ID, LEFT_PAREN, LEFT_BRACKET, lambda}
    FOLLOW(sequence) = {RIGHT_BRACE}

    // Structural Elements //

    FIRST(element) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(element) = {ID, LEFT_PAREN, LEFT_BRACKET, COLON, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    FIRST(elementBase) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(elementBase) = {LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, COLON, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    FIRST(optional) = {LEFT_PAREN}
    FOLLOW(optional) = {LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, COLON, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    FIRST(choice) = {LEFT_BRACKET}
    FOLLOW(choice) = {LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, COLON, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    FIRST(repetition) = {LEFT_BRACE, lambda}
    FOLLOW(repetition) = {ID, LEFT_PAREN, LEFT_BRACKET, COLON, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    FIRST(repetitionRange) = {COMMA, lambda}
    FOLLOW(repetitionRange) = {RIGHT_BRACE}

    FIRST(upperBound) = {NUMBER, lambda}
    FOLLOW(upperBound) = {RIGHT_BRACE}

    FIRST(optionalSuffix) = {QMARK, lambda}
    FOLLOW(optionalSuffix) = {LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, COLON, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    // Choices //

    FIRST(choiceList) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(choiceList) = {RIGHT_BRACKET}

    FIRST(choiceListTail) = {SLASH, lambda}
    FOLLOW(choiceListTail) = {RIGHT_BRACKET}

    FIRST(alternative) = {ID, LEFT_PAREN, LEFT_BRACKET}
    FOLLOW(alternative) = {SLASH, RIGHT_BRACKET}

    FIRST(probability) = {COLON, lambda}
    FOLLOW(probability) = {RIGHT_PAREN, LEFT_BRACE, ID, LEFT_PAREN, LEFT_BRACKET, COLON, RIGHT_BRACE, SLASH, RIGHT_BRACKET}

    // Word Structures //

    FIRST(words) = {WORDS}
    FOLLOW(words) = {RULES, EOF}

    FIRST(wordList) = {ID}
    FOLLOW(wordList) = {RULES, EOF}

    FIRST(wordListTail) = {COMMA, lambda}
    FOLLOW(wordListTail) = {RULES, EOF}

    FIRST(word) = {ID}
    FOLLOW(word) = {RULES, EOF}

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

        const identifier = this.symbol() ?? name;
        const members = this.classBody();

        return { name, identifier, members, lineNum, charNum };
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

        const weight = this.weight();

        return { name, weight, lineNum, charNum };
    }

    symbol() {
        if (this.test("SLASH")) {
            this.tokens.next();

            this.match("ID", "NUMBER");
            const symbol = this.tokens.current.value;
            this.tokens.next();

            return symbol;
        } else if (this.test("CLASSES", "COMMA", "EQUALS", "COLON", "RIGHT_BRACE", "EOF")) return null;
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