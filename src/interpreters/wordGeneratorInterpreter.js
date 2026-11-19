import { WordGeneratorLexer } from "./lexers.js";
import { WordGeneratorParser } from "./parsers.js";
import { WordGeneratorAnalyzer } from "./analyzers.js";

const lexer = new WordGeneratorLexer();
const parser = new WordGeneratorParser();
const analyzer = new WordGeneratorAnalyzer();

/*
    Diagnostic Codes:
    UNDEFINED_TOKEN
    UNEXPECTED_TOKEN
    MISSING_TOKEN
    UNEXPECTED_EOF
    UNDEFINED_REFERENCE
    DUPLICATE_DEFINITION
    INVALID_REFERENCE
    INVALID_VALUE
    CIRCULAR_DEPENDENCY

    UNEXPECTED_SECTION
    MISSING_SEPARATOR
    INVALID_STRUCTURE
    DUPLICATE_MEMBER
    INVALID_WEIGHT
    INVALID_RANGE
    EMPTY_DEFINITION
*/

export function wordGeneratorInterpreter(inputString) {
    const diagnostics = [];

    const lexerResult = lexer.run(inputString);
    diagnostics.push(...lexerResult.diagnostics);

    const parserResult = parser.run(lexerResult.tokens);
    /* TODO: Maybe check if there is already an error for a certain position bound */
    diagnostics.push(...parserResult.diagnostics);

    const analyzerResult = analyzer.run(parserResult.ast);
    diagnostics.push(...analyzerResult.diagnostics);

    /* Transfer AST to the active state */
    return { state: analyzerResult.state, diagnostics };
}