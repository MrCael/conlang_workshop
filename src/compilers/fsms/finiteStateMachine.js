/* Finite state machine base class */
class FiniteStateMachine {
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
        let charsRead = 1;

        /* Loop until the fsm is done */
        while (!result.done) {
            /* On each iteration, only pass in the string after the read characters */
            result = result.state(inputString.slice(charsRead));
            if (!result.done) charsRead++;
        }

        /* Store value that fsm returned */
        const value = inputString.slice(0, charsRead);

        /*
            Create a token containing the type and the value.
            If the token is undefined the value should be the character that was not recognized for error purposes
        */
        const token = { type: this.getTokenType(value), value };

        /* If fsm ends in a rejected state set characters read to 0 to avoid bugs */
        if (result.state() === "REJECTED") charsRead = 0;

        return token
    }
}

export class Colon extends FiniteStateMachine {
    getTokenType(value) {
        if (value === ":") return "COLON";
        else return "UNDEFINED";
    }

    initialState(inputString) {
        if (inputString[0] === ":") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}