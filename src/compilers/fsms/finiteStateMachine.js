/* Finite state machine base class */
class FiniteStateMachine {
    constructor(...states) {
        /* Bind all methods to this instance of FiniteStateMachine */
        for (const state of [...states, "getTokenType", "accepted", "rejected", "initialState"]) {
            this[state] = this[state].bind(this);
        }
    }

    /* Always return an undefined token as a base case */
    getTokenType() {
        return "UNDEFINED";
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
    initialState() {
        return { done: true, state: this.rejected };
    }

    /*
        This function takes an input string and returns a token
        Currently not compatible with multi-codepoint graphemes
    */
    run(inputString) {
        const inputChars = inputString.split("");
        /*
            Run the fsm with the initial state
            result: { done: Bool, state: Function }
        */
        let result = this.initialState(inputChars[0]);
        let charsRead = 1;

        /* Loop until the fsm is done */
        while (!result.done && inputChars[charsRead]) {
            /* On each iteration, only pass in the string after the read characters */
            result = result.state(inputChars[charsRead]);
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
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === ":") return "COLON";
        else return "UNDEFINED";
    }

    initialState(value) {
        if (value === ":") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class NewLine extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "\n") return "NEWLINE";
        else return "UNDEFINED";
    }

    initialState(value) {
        if (value === "\n") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class WhiteSpace extends FiniteStateMachine {
    constructor() {
        super("whitespaceState");
    }

    getTokenType(value) {
        if (/((?!\n)\s)+/.test(value)) return "WHITESPACE";
        else return "UNDEFINED";
    }

    initialState(value) {
        if (/((?!\n)\s)/.test(value)) return { done: false, state: this.whitespaceState };
        else return { done: true, state: this.rejected };
    }

    whitespaceState(value) {
        if (/((?!\n)\s)/.test(value)) return { done: false, state: this.whitespaceState };
        else return { done: true, state: this.accepted };
    }
}

export class Comma extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === ",") return "COMMA";
        else return "UNDEFINED";
    }

    initialState(value) {
        if (value === ",") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class Id extends FiniteStateMachine {
    constructor() { 
        super("idState");
    }

    getTokenType(value) {
        if (/[A-Za-z][A-Za-z0-9]*/.test(value)) return "ID";
        else return "UNDEFINED";
    }

    initialState(value) {
        if (/[A-Za-z]/.test(value)) return { done: false, state: this.idState };
        else return { done: true, state: this.rejected };
    }

    idState(value) {
        if (/[A-Za-z0-9]/.test(value)) return { done: false, state: this.idState };
        else if (/[^A-Za-z0-9]/.test(value)) return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}