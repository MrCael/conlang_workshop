/* Lexer Pseudo-code */

class Lexer {
    /* Each lexer is constructed with a list of fsms */
    constructor(_fsms = []) {
        this.fsms = _fsms;
    }

    /* This function takes an input string and returns a list of tokens */
    run(inputString) {
        const tokens = [];
        let lineNum = 1;
        let charNum = 1;

        /* Dedicated start of file token */
        let token = { type: "SOF", value: "", lineNum: 0, charNum: 0 };

        /* Loop until reaching an undefined token or the end of file token */
        while (token.type !== "EOF" && token.type !== "UNDEFINED") {
            /*
                Initialize the longest result as the first fsm token type with an emtpy string as the value.
                This might need to be adjusted later
            */
            let longestResult = { type: this.fsms[0].tokenType, value: "", length: 0 }; /* the length attribute might me unecessary */

            /* Loop through each fsm and take the longest and highest priority result as the token */  
            for (const fsm of this.fsms) {
                let result = runFsm(fsm, inputString); /* Probably change this to `let result = fsm.run(inputString)` */

                if (result.length > longestResult.length) longestResult = { type: fsm.tokenType, value: result.value, length: result.length };
            }

            /* Set the current token with the longest result and the current line and character numbers */
            token = { type: longestResult.type, value: longestResult.value, lineNum, charNum };

            /* Update line number and reset character number if token is a new line, otherwise increment character number for next token */
            if (token.type === "NEWLINE") {
                lineNum += 1;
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