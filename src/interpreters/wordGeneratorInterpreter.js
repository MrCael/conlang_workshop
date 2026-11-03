import { WordGeneratorLexer } from "./lexers.js";
import { WordGeneratorParser } from "./parsers.js";
import { WordGeneratorAnalyzer } from "./analyzers.js";

const lexer = new WordGeneratorLexer();
const parser = new WordGeneratorParser();
const analyzer = new WordGeneratorAnalyzer();

export function wordGeneratorInterpreter(inputString) {
    const tokens = lexer.run(inputString);
    const ast = parser.run(tokens);
    const state = analyzer.run(ast);

    /* Transfer AST to the active state */
    return state;
}