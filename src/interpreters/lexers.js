import { WhiteSpace, Comma, Equals, Id, Classes, LeftBrace, Number, Phonemes, RightBrace, Slash, Colon, Period, LeftBracket, RightBracket, LeftParen, RightParen, Plus, QMark, Star, Semicolon, Syllables, Words, Bang, Greater, Rules } from "./fsms.js";

/* Lexer base class */
class Lexer {
    /* Each lexer is constructed with a list of fsms */
    constructor(..._fsms) {
        this.fsms = [..._fsms];
        this.segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    }

    /* This function takes an input string and separates it into individual graphemes for processing */
    graphemes(inputString) {
        return [...this.segmenter.segment(inputString)].map((segment) => segment.segment);
    }

    /* This function takes an input string and returns a list of tokens */
    run(inputString) {
        const graphemes = this.graphemes(inputString);
        const tokens = [];
        let lineNum = 1;
        let charNum = 1;
        let token;

        /*
            Loop until reaching an undefined token or the end of the input
            On first check token?.type is undefined and undefined !== "UNDEFINED" is true
        */
        while (token?.type !== "UNDEFINED" && graphemes.length > 0) {
            /* Initialize longestResult as an undefined token with an emtpy string as the value */
            let longestResult = { type: "UNDEFINED", value: "", length: 0 };

            /* Loop through each fsm and take the longest and highest priority result as the token */  
            for (const fsm of this.fsms) {
                let result = fsm.run(graphemes);

                /* If result.value is longer than longestResult.value or if longestResult.type is undefined and result.type is not, replace longestResult */
                if (result.length > longestResult.length || (longestResult.type === "UNDEFINED" && result.type !== "UNDEFINED")) longestResult = result;
            }

            /* Set the current token to the longest result with the current line and character numbers */
            token = { ...longestResult, lineNum, charNum };

            /* If the token contains newline characters, update lineNum and reset charNum. Otherwise increment charNum for next token */
            if (token.type === "WHITESPACE" && token.value.includes("\n")) {
                lineNum += token.value.split("\n").length - 1;
                charNum = 1;
            } else charNum += token.length;

            /* Remove token from front of inputString */
            for (let i = 0; i < token.length; i++) graphemes.shift();

            /* Push token to list if not whitespace */
            if (token.type !== "WHITESPACE") tokens.push(token);
        }

        if (tokens.at(-1).type !== "UNDEFINED") tokens.push({ type: "EOF", value: "", lineNum, charNum });
        
        return tokens;
    }
}

export class WordGeneratorLexer extends Lexer {
    constructor() {
        super(new Phonemes(), new Classes(), new Syllables(), new Words(), new Id(), new Number(), new Period(), new Equals(), new LeftBrace(), new RightBrace(), new LeftBracket(), new RightBracket(), new LeftParen(), new RightParen(), new LeftBracket(), new RightBracket(), new LeftParen(), new RightParen(), new Plus(), new QMark(), new Slash(), new Star(), new Colon(), new Semicolon(), new Comma(), new WhiteSpace(), new Bang(), new Greater(), new Rules());
    }
}

// const testLexer = new WordGeneratorLexer();

// const input = `
// Rules:
//     mn > mn, qi! td !
// `;

// const tokens = testLexer.run(input);
// console.log(JSON.stringify(tokens, null, 2));