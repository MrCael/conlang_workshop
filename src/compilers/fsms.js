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

    /* This function takes an input string and returns a token */
    run(graphemes) {
        /*
            Run the fsm with the initial state
            result: { done: Bool, state: Function }
        */
        let result = this.initialState(graphemes[0]);
        let charsRead = 1;

        /* Loop until the fsm is done */
        while (!result.done && graphemes[charsRead]) {
            /* On each iteration, only pass in the next character to be processed */
            result = result.state(graphemes[charsRead]);
            if (!result.done) charsRead++;
        }

        /* Store value that fsm returned */
        const value = graphemes.slice(0, charsRead).join("");

        /*
            Create a token containing the type and the value.
            If the token is undefined the value should be the character that was not recognized for error purposes
        */

        return { type: this.getTokenType(value), value, length: charsRead };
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

    initialState(grapheme) {
        if (grapheme === ":") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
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

    initialState(grapheme) {
        if (grapheme === ",") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class Equals extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "=") return "EQUALS";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "=") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class Id extends FiniteStateMachine {
    constructor() {
        super("charState");
    }

    getTokenType(value) {
        if (/^(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298\p{Number}]\p{Mark}*)|\p{RGI_Emoji})+$/v.test(value)) return "ID";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298\p{Number}]\p{Mark}*)|\p{RGI_Emoji})/v.test(grapheme)) return { done: false, state: this.charState };
        else return { done: true, state: this.rejected };
    }

    charState(grapheme) {
        if (/(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298\p{Number}]\p{Mark}*)|\p{RGI_Emoji})/v.test(grapheme)) return { done: false, state: this.charState };
        else return { done: true, state: this.accepted };
    }
}

export class Modifier extends FiniteStateMachine {
    constructor() {
        super("modifierState");
    }

    getTokenType(value) {
        if (/^(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)+$/v.test(value)) return "MODIFIER";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return { done: true, state: this.rejected };
    }

    modifierState(grapheme) {
        if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return { done: true, state: this.accepted };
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

    initialState(grapheme) {
        if (grapheme === "\n") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class Transcription extends FiniteStateMachine {
    constructor() {
        super("charState", "modifierState");
    }

    getTokenType(value) {
        if (/^:(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298]\p{Mark}*)|\p{RGI_Emoji})+(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)*$/v.test(value)) return "TRANSCRIPTION";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === ":") return { done: false, state: this.charState };
        else return { done: true, state: this.rejected };
    }

    charState(grapheme) {
        if (/(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298]\p{Mark}*)|\p{RGI_Emoji})/v.test(grapheme)) return { done: false, state: this.charState };
        else if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return { done: true, state: this.accepted };
    }

    modifierState(grapheme) {
        if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return { done: true, state: this.accepted };
    }
}

export class Weight extends FiniteStateMachine {
    constructor() {
        super("numberState");
    }

    getTokenType(value) {
        if (/^:\p{Number}+$/u.test(value)) return "WEIGHT";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === ":") return { done: false, state: this.numberState };
        else return { done: true, state: this.rejected };
    }

    numberState(grapheme) {
        if (/\p{Number}/u.test(grapheme)) return { done: false, state: this.numberState };
        else return { done: true, state: this.accepted };
    }
}

export class WhiteSpace extends FiniteStateMachine {
    constructor() {
        super("whitespaceState");
    }

    getTokenType(value) {
        if (/^[^\S\n]+$/u.test(value)) return "WHITESPACE";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/[^\S\n]/u.test(grapheme)) return { done: false, state: this.whitespaceState };
        else return { done: true, state: this.rejected };
    }

    whitespaceState(grapheme) {
        if (/[^\S\n]/u.test(grapheme)) return { done: false, state: this.whitespaceState };
        else return { done: true, state: this.accepted };
    }
}