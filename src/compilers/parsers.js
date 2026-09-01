/*
    ## Datalog Grammar

    A Datalog program is syntactically correct if there exists a derivation of the Datalog grammar that matches the token stream created by the Datalog program input. Finding a derivation for this project is done with a _recursive descent parser using FIRST and FOLLOW sets_. The token stream for the parser comes from the lexer in Project 0.

    The Datalog grammar is below. The non-terminals in the grammar begin with a lower-case letter. Terminal symbols in the grammar are written in all upper-case letters. The word 'lambda' in the grammar represents the empty string.

    Note that comments do not appear in the grammar because comments should be ignored by adding the `COMMENT` token to hidden. See the example in `lexer.py` where the `WHITESPACE` token is added to hidden.

    ```
    datalogProgram  ->  SCHEMES COLON scheme schemeList FACTS COLON factList RULES COLON ruleList QUERIES COLON query queryList EOF

    schemeList  ->  scheme schemeList | lambda
    factList    ->  fact factList | lambda
    ruleList    ->  rule ruleList | lambda
    queryList   ->  query queryList | lambda

    scheme      ->  ID LEFT_PAREN ID idList RIGHT_PAREN
    fact        ->  ID LEFT_PAREN STRING stringList RIGHT_PAREN PERIOD
    rule        ->  headPredicate COLON_DASH predicate predicateList PERIOD
    query           ->      predicate Q_MARK

    headPredicate   ->  ID LEFT_PAREN ID idList RIGHT_PAREN
    predicate   ->  ID LEFT_PAREN parameter parameterList RIGHT_PAREN

    predicateList   ->  COMMA predicate predicateList | lambda
    parameterList   ->  COMMA parameter parameterList | lambda
    stringList  ->  COMMA STRING stringList | lambda
    idList      ->  COMMA ID idList | lambda
    parameter   ->  STRING | ID
    ```
*/

/*
    Non-Terminals:
    ID
    MODIFIER
    TRANSCRIPTION
    WEIGHT
    COMMA
    EQUALS
    EOF
*/

/* Word Generator Phonology Section Grammar */
/*
    phonologyBulkAdd -> ID classOrMember EOF

    classOrMember -> classIdentifier EQUALS memberList | memberBody memberList | lambda
    classIdentifier -> COMMA ID | lambda

    memberList -> member memberList | lambda
    member -> ID memberBody
    memberBody -> optionalModifier optionalTranscription optionalWeight | lambda

    optionalModifier -> MODIFIER | lambda
    optionalTranscription -> TRANSCRIPTION | lambda
    optionalWeight -> WEIGHT | lambda
*/

/* FIRST and FOLLOW sets */
/*
    FIRST(phonologyBulkAdd) = {ID}
    FOLLOW(phonologyBulkAdd) = {EOF}

    FIRST(classOrMember) = {COMMA, EQUALS, MODIFIER, TRANSCRIPTION, WEIGHT, ID, lambda}
    FOLLOW(classOrMember) = {EOF}

    FIRST(classIdentifier) = {COMMA, lambda}
    FOLLOW(classIdentifier) = {EQUALS}

    FIRST(memberList) = {ID, lambda}
    FOLLOW(memberList) = {EOF}

    FIRST(member) = {ID}
    FOLLOW(member) = {ID, EOF}

    FIRST(memberBody) = {MODIFIER, TRANSCRIPTION, WEIGHT, lambda}
    FOLLOW(memberBody) = {ID, EOF}

    FIRST(optionalModifier) = {MODIFIER, lambda}
    FOLLOW(optionalModifier) = {TRANSCRIPTION, WEIGHT, ID, EOF}

    FIRST(optionalTranscription) = {TRANSCRIPTION, lambda}
    FOLLOW(optionalTranscription) = {WEIGHT, ID, EOF}

    FIRST(optionalWeight) = {WEIGHT, lambda}
    FOLLOW(optionalWeight) = {ID, EOF}
*/

import { PhonologyLexer } from "./lexers.js";

export class CustomIterator {
    constructor(_collection = []) {
        this.iterator = _collection.values();
        this.current = this.next();
    }

    current() {
        return this.current.value;
    }

    next() {
        this.current = this.iterator.next();
    }
}

export class Parser {
    constructor(_lexer, _initialProduction) {
        this.lexer = _lexer;
        this.initialProduction = this[_initialProduction];
        this.tokens = new CustomIterator();
    }

    /* This function is used to test the token when a terminal is expected */
    match(tokenType) {
        if (this.tokens.current().type !== tokenType) this.error();
    }

    /* This function is used to decide what grammar production to choose */
    test(...tokenTypes) {
        return [...tokenTypes].some((tokenType) => tokenType === this.tokens.current().type);
    }

    error() {
        const token = this.tokens.current();
        throw new Error(`Invalid Token ${token.type} at line ${token.lineNum} character ${token.charNum}`);
    }

    run(inputString) {
        this.tokens = new CustomIterator(this.lexer.run(inputString));
        this.initialProduction();
    }
}

export class PhonologyParser extends Parser {
    constructor(_addClass = () => {}, _addPhoneme = () => {}) {
        super(new PhonologyLexer(), "phonologyBulkAdd");

        this.createClass = _addClass;
        this.createPhoneme = _addPhoneme;
    }

    phonologyBulkAdd() {
        this.match("ID");
        this.tokens.next();

        this.classOrMember();

        this.match("EOF");
    }

    classOrMember() {
        if (this.test("ID", "MODIFIER", "TRANSCRIPTION", "WEIGHT")) {
            this.memberBody();

            this.memberList();

            // Add phonemes to list
        } else if (this.test("COMMA", "EQUALS")) {
            this.classIdentifier();

            this.match("EQUALS");
            this.tokens.next();

            this.memberList();

            // Add class to list
        } else if (this.test("EOF")) {
            // Assume id is a phoneme and add it to list
        }
    }

    classIdentifier() {
        if (this.test("COMMA")) {
            this.match("COMMA");
            this.tokens.next();

            this.match("ID");
            this.tokens.next();
            
            // Add class information to class
        } else this.match("EQUALS");
    }

    memberList() {
        if (this.test("ID")) {
            this.member();

            this.memberList();

            // Add members to tracked member list
        } else this.match("EOF");
    }

    member() {
        this.match("ID");
        this.tokens.next();

        this.memberBody();
    }

    memberBody() {
        if (this.test("MODIFIER", "TRANSCRIPTION", "WEIGHT")) {
            this.optionalModifier();
            this.tokens.next();

            this.optionalTranscription();

            this.optionalWeight();
        } else if (this.test("ID", "EOF")) {
            // empty member body
        }
        else this.error();
    }

    optionalModifier() {
        /* Return the modifier */
        if (this.test("MODIFIER")) return this.tokens.current().value;
        /* Return an empty string is no modifier is present to concatenate with the member id */
        else if (this.test("ID", "TRANSCRIPTION", "WEIGHT", "EOF")) return "";
        /* Error otherwise */
        else this.error();
    }

    optionalTranscription() {
        /* Return the transcription without the colon at the start of the token value */
        if (this.test("TRANSCRIPTION")) this.tokens.current().value.slice(1);
        /* Return a null transcription if none is present */
        else if (this.test("ID", "WEIGHT", "EOF")) return null;
        /* Error otherwise */
        else this.error();
    }

    optionalWeight() {
        /* Return the weight as a number without the colon at the start of the token value */
        if (this.test("WEIGHT")) return Number(this.tokens.current().value.slice(1));
        /* Return a null weight if none is present */
        else if (this.test("ID", "EOF")) return null;
        /* Error otherwise */
        else this.error();
    }
}

const classes = [];
const phonemes = [];

const addClass = (name, identifier, memberPhonemes, memberClasses) => {
    classes.push({ id: classes.length, name, identifier, memberPhonemes, memberClasses, membersShown: false });
};

const addPhoneme = (character, transcription, weight) => {
    phonemes.push({ id: phonemes.length, character, transcription, weight });
};

const phonologyParser = new PhonologyParser(addClass, addPhoneme);

phonologyParser.run("Consonants, C = ng˩ c:ts:1");