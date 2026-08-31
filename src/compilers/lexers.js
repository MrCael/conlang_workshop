import { NewLine, WhiteSpace, Comma, Equals, Id, Transcription, Weight, Modifier } from "./fsms.js";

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

            /* Update lineNum and reset charNum if token is a new line, otherwise increment charNum for next token */
            if (token.type === "NEWLINE") {
                lineNum++;
                charNum = 1;
            } else charNum += token.length;

            /* Remove token from front of inputString */
            for (let i = 0; i < token.length; i++) graphemes.shift();

            /* Possibly hide unecessary tokens like whitespace here */

            /* Push token to list and loop */
            if (token.type !== "WHITESPACE" && token.type !== "NEWLINE") tokens.push(token);
        }

        if (tokens.at(-1).type !== "UNDEFINED") tokens.push({ type: "EOF", value: "", lineNum, charNum: charNum });
        
        return tokens;
    }
}

/* Word Generator Lexers */

export class PhonologyLexer extends Lexer {
    constructor() {
        super(new Id(), new Modifier(), new Transcription(), new Weight(), new Comma(), new Equals(), new NewLine(), new WhiteSpace());
    }
}

/* Test Lexer */
class TestLexer extends Lexer {
    constructor() {
        super(new Id(), new Modifier(), new Transcription(), new Weight(), new Comma(), new Equals(), new NewLine(), new WhiteSpace());
    }
}

const testLexer = new TestLexer();

const tokens = testLexer.run("Consonants, C = ng˩ c:ts:1");
console.log(tokens);

/*
    Add an fsm for transcription that detects a colon followed by an id
    Add an fsm for weight that detects a colon followed by a number

    Then use these new token types to redifine the grammar to be LL(1)

    You may also need to do a similar thing for the `class` grammar entry because I think that is also ambiguous
*/