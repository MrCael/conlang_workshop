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
    DUPLICATE_IDENTIFIER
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

/*
    Merge the diagnostics from every stage into one list with at most one diagnostic per position (same `from` and `to`), sorted by position
    `diagnostics` must be in stage order (lexer, then parser, then analyzer): when two diagnostics share a position, the first one wins, since an earlier stage's error is usually the root cause of a later one
*/
function filterAndSortDiagnostics(diagnostics) {
    const seen = new Set();
    const unique = diagnostics.filter((d) => {
        const key = `${d.from}:${d.to}`;
        if (seen.has(key)) return false;
        
        seen.add(key);
        return true;
    });

    /* Sort by start, then by end so a zero-width marker comes before a wider range at the same start */
    return unique.sort((a, b) => a.from - b.from || a.to - b.to);
}

export function wordGeneratorInterpreter(inputString) {
    const diagnostics = [];

    const lexerResult = lexer.run(inputString);
    diagnostics.push(...lexerResult.diagnostics);

    const parserResult = parser.run(lexerResult.tokens);
    diagnostics.push(...parserResult.diagnostics);

    let state = null;
    if (diagnostics.filter((d) => d.severity === "error").length == 0) {
        const analyzerResult = analyzer.run(parserResult.ast);
        diagnostics.push(...analyzerResult.diagnostics);
        state = analyzerResult.state;
    }

    return { state, diagnostics: filterAndSortDiagnostics(diagnostics) };
}

// const input = `
// Phonemes:
//     p t k q f s x h a e i o u
// Classes:
//     Consonants / C = { S F }
//     Stops / S = { p t k q }
//     Fricatives / F = { f s x h }
//     Vowels / V = { a e i o u }
// Syllables:
//     Open / O = { VCC{1,2} }
// `;

// const output = wordGeneratorInterpreter(input);
// console.log(JSON.stringify(output.state, null, 2));
// console.log(JSON.stringify(output.diagnostics, null, 2));