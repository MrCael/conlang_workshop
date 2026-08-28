/* Finite state machine base class */
class FiniteStateMachine {
    /* Each finite state machine is constructed with a token type and an initial state */
    constructor(_tokenType = "UNDEFINED") {
        this.tokenType = _tokenType;
    }

    /* This function is an accepted state */
    accepted() {
        return "ACCEPTED";
    }

    /* This function is an rejected state */
    rejected() {
        return "REJECTED";
    }

    /* This function is a base initial state */
    initialState(inputString) {
        return { done: true, state: this.rejected };
    }

    /*
        This function takes an input string and returns a token
        Currently not compatible with multi-codepoint graphemes
    */
    run(inputString) {
        /*
            Run the fsm with the initial state
            result: { done: Bool, state: Function }
        */
        let result = this.initialState(inputString);
        let charsRead = 0;

        /* Loop until the fsm is done */
        while (!result.done) {
            /* Increment charsRead first so when fsm terminates an extra character isn't treated as read */
            charsRead++;
            result = result.state(inputString.slice(charsRead));
        }

        /* If fsm ends in a rejected state set characters read to 0 to avoid bugs */
        if (result.state() === "REJECTED") charsRead = 0;

        /* Return the type and value of the token found for the lexer. If the fsm failed the value is an empty string. */
        return { type: this.tokenType, value: inputString.slice(0, charsRead) };
    }
}

class Colon extends FiniteStateMachine {
    constructor() {
        super("COLON");
    }

    initialState(inputString) {
        if (inputString[0] === ":") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}