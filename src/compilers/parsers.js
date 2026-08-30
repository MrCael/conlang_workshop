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

/* Word Generator Phonology Section Grammar */
/*
    phonologyBulkAdd -> class phonemeList

    class -> ID classIdentifier EQUALS

    classIdentifier -> COMMA ID | lambda

    phonemeList -> phoneme phonemeList | lambda

    phoneme -> ID transcription weight

    transcription -> COLON ID | lambda
    
    weight -> COLON NUMBER | lambda
*/