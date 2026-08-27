/* Lexer Pseudo-code */

/* Make this a class and make inherited classes for each specific lexer with the relevant fsms hard coded in */
function lexer(inputString) {
    const tokens = [];
    const fsms = [];
    let lineNum = 1;
    let charNum = 1;

    /* Dedicated start of file token */
    let token = { type: "SOF", value: "", lineNum: 0, charNum: 0 };

    /* Loop until reaching an undefined token or the end of file token */
    while (token.type !== "EOF" && token.type !== "UNDEFINED") {
        /* Run a function to get the next token */
        token = get_token(inputString, fsms);

        /* Update the token with the current line and character numbers for logging */
        token.lineNum = lineNum;
        token.charNum = charNum;

        /*
            Update line number and reset character number if token is a new line,
            otherwise increment character number for next token
        */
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

// while not _is_last_token(token):
//     token = _get_token(input_string, fsms)
//     token.line_num = line_num
//     line_num += _get_new_lines(token.value)
//     input_string = input_string.removeprefix(token.value)
//     if token.token_type in hidden:
//         continue
//     if token.token_type == "UNDEFINED":
//         yield token
//         break
//     yield token