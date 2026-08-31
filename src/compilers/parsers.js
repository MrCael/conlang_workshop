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
*/

/* Word Generator Phonology Section Grammar */
/*
    phonologyBulkAdd -> ID classOrPhoneme EOF

    classOrPhoneme -> classIdentifier EQUALS phonemeList | phonemeBody phonemeList
    classIdentifier -> COMMA ID | lambda

    phonemeList -> phoneme phonemeList | lambda
    phoneme -> ID phonemeBody
    phonemeBody -> modifier transcription weight | lambda

    modifier -> MODIFIER | lambda
    transcription -> TRANSCRIPTION | lambda
    weight -> WEIGHT | lambda
*/

/* FIRST and FOLLOW sets */
/*
    FIRST(phonologyBulkAdd) = {}
    FOLLOW(phonologyBulkAdd) = {}

    FIRST(classOrPhoneme) = {}
    FOLLOW(classOrPhoneme) = {}

    FIRST(classIdentifier) = {}
    FOLLOW(classIdentifier) = {}

    FIRST(phonemeList) = {}
    FOLLOW(phonemeList) = {}

    FIRST(phoneme) = {}
    FOLLOW(phoneme) = {}

    FIRST(phonemeBody) = {}
    FOLLOW(phonemeBody) = {}

    FIRST(modifier) = {}
    FOLLOW(modifier) = {}

    FIRST(transcription) = {}
    FOLLOW(transcription) = {}

    FIRST(weight) = {}
    FOLLOW(weight) = {}
*/



/* Old word generator phonology section grammar */
/*
    phonologyBulkAdd -> class phonemeList EOF

    class -> ID classIdentifier EQUALS | lambda

    classIdentifier -> COMMA ID | lambda

    phonemeList -> phoneme phonemeList | lambda

    phoneme -> ID modifier transcription weight

    modifier -> MODIFIER modifier | lambda

    transcription -> COLON ID | lambda

    weight -> COLON NUMBER | lambda
*/

/* Old FIRST and FOLLOW sets */
/*
    FIRST(phonologyBulkAdd) = {ID, EOF}
    FOLLOW(phonologyBulkAdd) = {$}

    FIRST(class) = {lambda, ID}
    FOLLOW(class) = {ID, EOF}

    FIRST(classIdentifier) = {lambda, COMMA}
    FOLLOW(classIdentifier) = {EQUALS}

    FIRST(phonemeList) = {lambda, ID}
    FOLLOW(phonemeList) = {EOF}

    FIRST(phoneme) = {ID}
    FOLLOW(phoneme) = {ID, EOF}

    FIRST(modifier) = {lambda, MODIFIER}
    FOLLOW(modifier) = {COLON, ID, EOF}

    FIRST(transcription) = {lambda, COLON}
    FOLLOW(transcription) = {COLON, ID, EOF}

    FIRST(weight) = {lambda, COLON}
    FOLLOW(weight) = {ID, EOF}
*/

export class Parser {
    constructor() {
        // code
    }

    match(token, tokenType) {
        return token.type === tokenType;
    }

    run(tokens) {
        // code
    }
}