import { Colon, NewLine, WhiteSpace, Comma, Id } from "./fsms/FiniteStateMachine.js";

/* Lexer base class */
class Lexer {
    /* Each lexer is constructed with a list of fsms */
    constructor(..._fsms) {
        this.fsms = [..._fsms];
    }

    /*
        This function takes an input string and returns a list of tokens
        Currently not compatible with multi-codepoint graphemes
    */
    run(inputString) {
        const tokens = [];
        let lineNum = 1;
        let charNum = 1;
        let token;

        /*
            Loop until reaching an undefined token or the end of the input
            On first check token?.type is undefined and undefined !== "UNDEFINED" is true
        */
        while (token?.type !== "UNDEFINED" && inputString !== "") {
            /* Initialize longestResult as an undefined token with an emtpy string as the value */
            let longestResult = { type: "UNDEFINED", value: "" };

            /* Loop through each fsm and take the longest and highest priority result as the token */  
            for (const fsm of this.fsms) {
                let result = fsm.run(inputString);

                /* If result.value is longer than longestResult.value or if longestResult.type is undefined and result.type is not, replace longestResult */
                if (result.value.length > longestResult.value.length || (result.type !== "UNDEFINED" && longestResult.type === "UNDEFINED")) longestResult = result;
            }

            /* Set the current token to the longest result with the current line and character numbers */
            token = { ...longestResult, lineNum, charNum };

            /* Update lineNum and reset charNum if token is a new line, otherwise increment charNum for next token */
            if (token.type === "NEWLINE") {
                lineNum++;
                charNum = 1;
            } else charNum += token.value.length;

            /* Remove token from front of inputString */
            inputString = inputString.replace(new RegExp(`^${token.value}`), "");

            /* Possibly hide unecessary tokens like whitespace here */

            /* Push token to list and loop */
            tokens.push(token);
        }
        
        return tokens;
    }
}

/* Word Generator Lexers */

export class PhonologyLexer extends Lexer {
    constructor() {
        super([]);
    }
}

class TestLexer extends Lexer {
    constructor() {
        super(new Id(), new Colon(), new Comma(), new NewLine(), new WhiteSpace());
    }
}

const testLexer = new TestLexer();

const tokens = testLexer.run("Test1 Test2 Test3 abc::, ::a\t,\t\t  \r   \r\n::,a");
console.log(tokens);