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

export class Classes extends FiniteStateMachine {
    constructor() {
        super("cState", "lState", "aState", "sState", "eState", "completedState");
    }

    getTokenType(value) {
        if (value === "Classes") return "CLASSES";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "C") return { done: false, state: this.cState };
        else return { done: true, state: this.rejected };
    }

    cState(grapheme) {
        if (grapheme === "l") return { done: false, state: this.lState };
        else return { done: true, state: this.rejected };
    }

    lState(grapheme) {
        if (grapheme === "a") return { done: false, state: this.aState };
        else return { done: true, state: this.rejected };
    }

    aState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.sState };
        else return { done: true, state: this.rejected };
    }

    sState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.sState };
        else if (grapheme === "e") return { done: false, state: this.eState };
        else return { done: true, state: this.rejected };
    }

    eState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.completedState };
        else return { done: true, state: this.rejected };
    }

    completedState() {
        return { done: true, state: this.accepted };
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
        if (["Phonemes", "Classes", "Syllables", "Words", "Rules"].includes(value)) return "UNDEFINED";
        else if (/^(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298']\p{Mark}*)|\p{RGI_Emoji})+(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)*$/v.test(value)) return "ID";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298']\p{Mark}*)|\p{RGI_Emoji})/v.test(grapheme)) return { done: false, state: this.charState };
        else return { done: true, state: this.rejected };
    }

    charState(grapheme) {
        if (/(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}!?\|‖∅\u01C0\u01C1\u01C2\u01C3\u0298']\p{Mark}*)|\p{RGI_Emoji})/v.test(grapheme)) return { done: false, state: this.charState };
        else if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return { done: true, state: this.accepted };
    }

    modifierState(grapheme) {
        if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return { done: true, state: this.accepted };
    }
}

export class LeftBrace extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "{") return "LEFT_BRACE";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "{") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class Number extends FiniteStateMachine {
    constructor() {
        super("numberState");
    }

    getTokenType(value) {
        if (/^[0-9]+$/u.test(value)) return "NUMBER";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/[0-9]/u.test(grapheme)) return { done: false, state: this.numberState };
        else return { done: true, state: this.rejected };
    }

    numberState(grapheme) {
        if (/[0-9]/u.test(grapheme)) return { done: false, state: this.numberState };
        else return { done: true, state: this.accepted };
    }
}

export class Period extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === ".") return "PERIOD";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === ".") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class Phonemes extends FiniteStateMachine {
    constructor() {
        super("pState", "hState", "oState", "nState", "eState", "mState", "completedState");
    }

    getTokenType(value) {
        if (value === "Phonemes") return "PHONEMES";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "P") return { done: false, state: this.pState };
        else return { done: true, state: this.rejected };
    }

    pState(grapheme) {
        if (grapheme === "h") return { done: false, state: this.hState };
        else return { done: true, state: this.rejected };
    }

    hState(grapheme) {
        if (grapheme === "o") return { done: false, state: this.oState };
        else return { done: true, state: this.rejected };
    }

    oState(grapheme) {
        if (grapheme === "n") return { done: false, state: this.nState };
        else return { done: true, state: this.rejected };
    }

    nState(grapheme) {
        if (grapheme === "e") return { done: false, state: this.eState };
        else return { done: true, state: this.rejected };
    }

    eState(grapheme) {
        if (grapheme === "m") return { done: false, state: this.mState };
        else if (grapheme === "s") return { done: false, state: this.completedState };
        else return { done: true, state: this.rejected };
    }

    mState(grapheme) {
        if (grapheme === "e") return { done: false, state: this.eState };
        else return { done: true, state: this.rejected };
    }

    completedState() {
        return { done: true, state: this.accepted };
    }
}

export class RightBrace extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "}") return "RIGHT_BRACE";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "}") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class Slash extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "/") return "SLASH";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "/") return { done: true, state: this.accepted };
        else return { done: true, state: this.rejected };
    }
}

export class WhiteSpace extends FiniteStateMachine {
    constructor() {
        super("whitespaceState");
    }

    getTokenType(value) {
        if (/^\s+$/u.test(value)) return "WHITESPACE";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/\s/u.test(grapheme)) return { done: false, state: this.whitespaceState };
        else return { done: true, state: this.rejected };
    }

    whitespaceState(grapheme) {
        if (/\s/u.test(grapheme)) return { done: false, state: this.whitespaceState };
        else return { done: true, state: this.accepted };
    }
}