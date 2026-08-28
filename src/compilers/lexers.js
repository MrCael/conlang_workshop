/* Lexer base class */
class Lexer {
    /* Each lexer is constructed with a list of fsms */
    constructor(_fsms = []) {
        this.fsms = _fsms;
    }

    /*
        This function takes an input string and returns a list of tokens
        Currently not compatible with multi-codepoint graphemes
    */
    run(inputString) {
        const tokens = [];
        let lineNum = 1;
        let charNum = 1;

        /* Dedicated start of file token */
        let token = { type: "SOF", value: "", lineNum: 0, charNum: 0 };

        /* Loop until reaching an undefined token or the end of file token */
        while (token.type !== "EOF" && token.type !== "UNDEFINED") {
            /*
                Initialize longestResult as the first fsm token type with an emtpy string as the value.
                This might need to be adjusted later. Maybe initialize as an undefined token?
            */
            let longestResult = { type: this.fsms[0].tokenType, value: "" };

            /* Loop through each fsm and take the longest and highest priority result as the token */  
            for (const fsm of this.fsms) {
                let result = fsm.run(inputString);

                /* If result and longestResult are equal keep longest result, otherwise overwrite longestResult */
                if (result.value.length > longestResult.value.length) longestResult = { type: fsm.tokenType, value: result.value };
            }

            /* Set the current token to the longest result with the current line and character numbers */
            token = { type: longestResult.type, value: longestResult.value, lineNum, charNum };

            /* Update lineNum and reset charNum if token is a new line, otherwise increment charNum for next token */
            if (token.type === "NEWLINE") {
                lineNum++;
                charNum = 1;
            } else charNum += token.value.length; /* or token.length, whichever is easier */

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