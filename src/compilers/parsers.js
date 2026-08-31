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
    phonologyBulkAdd -> ID classOrPhoneme EOF

    classOrPhoneme -> classIdentifier EQUALS phonemeList | phonemeBody phonemeList | lambda
    classIdentifier -> COMMA ID | lambda

    phonemeList -> phoneme phonemeList | lambda
    phoneme -> ID phonemeBody
    phonemeBody -> optionalModifier optionalTranscription optionalWeight | lambda

    optionalModifier -> MODIFIER | lambda
    optionalTranscription -> TRANSCRIPTION | lambda
    optionalWeight -> WEIGHT | lambda
*/

/* FIRST and FOLLOW sets */
/*
    FIRST(phonologyBulkAdd) = {ID}
    FOLLOW(phonologyBulkAdd) = {EOF}

    FIRST(classOrPhoneme) = {COMMA, EQUALS, MODIFIER, TRANSCRIPTION, WEIGHT, ID, lambda}
    FOLLOW(classOrPhoneme) = {EOF}

    FIRST(classIdentifier) = {COMMA, lambda}
    FOLLOW(classIdentifier) = {EQUALS}

    FIRST(phonemeList) = {ID, lambda}
    FOLLOW(phonemeList) = {EOF}

    FIRST(phoneme) = {ID}
    FOLLOW(phoneme) = {ID, EOF}

    FIRST(phonemeBody) = {MODIFIER, TRANSCRIPTION, WEIGHT, lambda}
    FOLLOW(phonemeBody) = {ID, EOF}

    FIRST(optionalModifier) = {MODIFIER, lambda}
    FOLLOW(optionalModifier) = {TRANSCRIPTION, WEIGHT, ID, EOF}

    FIRST(optionalTranscription) = {TRANSCRIPTION, lambda}
    FOLLOW(optionalTranscription) = {WEIGHT, ID, EOF}

    FIRST(optionalWeight) = {WEIGHT, lambda}
    FOLLOW(optionalWeight) = {ID, EOF}
*/

import { PhonologyLexer } from "./lexers.js";

export class Parser {
    constructor(_lexer, _initialProduction) {
        this.lexer = _lexer;
        this.initialProduction = this[_initialProduction];
    }

    match(token, tokenType) {
        return token.type === tokenType;
    }

    run(inputString) {
        const tokens = this.lexer.run(inputString);
        this.initialProduction(tokens);
    }
}

export class PhonologyParser extends Parser {
    constructor(_createClass = () => {}, _createPhoneme = () => {}) {
        super(new PhonologyLexer(), "phonologyBulkAdd");

        this.createClass = _createClass;
        this.createPhoneme = _createPhoneme;
    }

    phonologyBulkAdd(tokens) {
        // code
    }

    classOrPhoneme(tokens) {
        // code
    }

    classIdentifier(tokens) {
        // code
    }

    phonemeList(tokens) {
        // code
    }

    phoneme(tokens) {
        // code
    }

    phonemeBody(tokens) {
        // code
    }

    optionalModifier(tokens) {
        // code
    }

    optionalTranscription(tokens) {
        // code
    }

    optionalWeight(tokens) {
        // code
    }
}

const phonologyParser = new PhonologyParser();

phonologyParser.run("Consonants, C = ng˩ c:ts:1");