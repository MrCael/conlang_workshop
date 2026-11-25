import { WhiteSpace, Comma, Equals, Id, Classes, LeftBrace, Number, Phonemes, RightBrace, Slash, Colon, Period, LeftBracket, RightBracket, LeftParen, RightParen, Plus, QMark, Star, Semicolon, Syllables, Words, Bang, Greater, Rules } from "./fsms.js";

/* Lexer base class */
class Lexer {
    /* Each lexer is constructed with a list of fsms */
    constructor(..._fsms) {
        this.fsms = [..._fsms];
        this.segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
        this.diagnostics = [];
    }

    /* This function takes an input string and separates it into individual graphemes for processing */
    graphemes(inputString) {
        return [...this.segmenter.segment(inputString)].map((segment) => segment.segment);
    }

    /* This function adds a diagnostic */
    addDiagnostic(from, to, tokenValue) {
        this.diagnostics.push({ from, to, severity: "error", code: "UNDEFINED_TOKEN", message: `Undefined token: ${tokenValue}`, source: "LEXER" });
    }

    /* This function takes an input string and returns a list of tokens */
    run(inputString) {
        this.diagnostics = [];
        const graphemes = this.graphemes(inputString);
        const tokens = [];
        let tokenStart = 0;

        /*
            Loop until reaching an undefined token or the end of the input
            On first check token?.type is undefined and undefined !== "UNDEFINED" is true
        */
        while (graphemes.length > 0) {
            /* Initialize longestResult as an undefined token with an emtpy string as the value */
            let longestResult = { type: "UNDEFINED", value: "", length: 0 };

            /* Loop through each fsm and take the longest and highest priority result as the token */  
            for (const fsm of this.fsms) {
                let result = fsm.run(graphemes);

                /* If result.value is longer than longestResult.value or if longestResult.type is undefined and result.type is not, replace longestResult */
                if (result.length > longestResult.length || (longestResult.type === "UNDEFINED" && result.type !== "UNDEFINED")) longestResult = result;
            }

            /* Calculate the start and end positions of the token for the CodeMirror editor to display errors */
            const from = tokenStart;
            const to = tokenStart + longestResult.value.length;
            let token = { ...longestResult, from, to };

            tokenStart = to;

            /* Add diagnostic if token is undefined */
            if (token.type === "UNDEFINED") this.addDiagnostic(from, to, token.value);

            /* Remove token from front of inputString */
            for (let i = 0; i < token.length; i++) graphemes.shift();

            /* Push token to list if not whitespace */
            if (token.type !== "WHITESPACE") tokens.push(token);
        }

        tokens.push({ type: "EOF", value: "", from: inputString.length, to: inputString.length });
        
        return { tokens, diagnostics: this.diagnostics };
    }
}

export class WordGeneratorLexer extends Lexer {
    constructor() {
        super(new Phonemes(), new Classes(), new Syllables(), new Words(), new Id(), new Number(), new Period(), new Equals(), new LeftBrace(), new RightBrace(), new LeftBracket(), new RightBracket(), new LeftParen(), new RightParen(), new LeftBracket(), new RightBracket(), new LeftParen(), new RightParen(), new Plus(), new QMark(), new Slash(), new Star(), new Colon(), new Semicolon(), new Comma(), new WhiteSpace(), new Bang(), new Greater(), new Rules());
    }
}

// const testLexer = new WordGeneratorLexer();

// const input = "C   V\n$T\u0303";

// const tokens = testLexer.run(input);
// console.log(JSON.stringify(tokens, null, 2));