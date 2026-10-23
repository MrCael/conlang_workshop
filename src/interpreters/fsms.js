/* Finite state machine base class */
class FiniteStateMachine {
    constructor(...states) {
        /* Bind all methods to this instance of FiniteStateMachine */
        for (const state of [...states, "getTokenType", "accepted", "rejected", "initialState"]) {
            this[state] = this[state].bind(this);
        }

        /* Set variables to return when token is either accepted or rejected */
        this.acceptToken = { done: true, state: this.accepted };
        this.rejectToken = { done: true, state: this.rejected };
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
        return this.rejectToken;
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

export class Bang extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "!") return "BANG";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "!") return this.acceptToken;
        else return this.rejectToken;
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
        else return this.rejectToken;
    }

    cState(grapheme) {
        if (grapheme === "l") return { done: false, state: this.lState };
        else return this.rejectToken;
    }

    lState(grapheme) {
        if (grapheme === "a") return { done: false, state: this.aState };
        else return this.rejectToken;
    }

    aState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.sState };
        else return this.rejectToken;
    }

    sState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.sState };
        else if (grapheme === "e") return { done: false, state: this.eState };
        else return this.rejectToken;
    }

    eState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.completedState };
        else return this.rejectToken;
    }

    completedState() {
        return this.acceptToken;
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
        if (grapheme === ":") return this.acceptToken;
        else return this.rejectToken;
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
        if (grapheme === ",") return this.acceptToken;
        else return this.rejectToken;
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
        if (grapheme === "=") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class Greater extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === ">") return "GREATER";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === ">") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class Id extends FiniteStateMachine {
    constructor() {
        super("charState");
    }

    getTokenType(value) {
        if (["Phonemes", "Classes", "Syllables", "Words", "Rules"].includes(value)) return "UNDEFINED";
        else if (/^(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}\|‖\u01C0\u01C1\u01C2\u01C3\u0298']\p{Mark}*)|\p{RGI_Emoji})+(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)*$/v.test(value)) return "ID";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}\|‖\u01C0\u01C1\u01C2\u01C3\u0298']\p{Mark}*)|\p{RGI_Emoji})/v.test(grapheme)) return { done: false, state: this.charState };
        else return this.rejectToken;
    }

    charState(grapheme) {
        if (/(?:(?:[\p{Lu}\p{Ll}\p{Lt}\p{Lo}\|‖\u01C0\u01C1\u01C2\u01C3\u0298']\p{Mark}*)|\p{RGI_Emoji})/v.test(grapheme)) return { done: false, state: this.charState };
        else if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return this.acceptToken;
    }

    modifierState(grapheme) {
        if (/(?:\p{Lm}|˩|˨|˧|˦|˥|˥˩|˩˥|˩˨|˦˥|˧˦˧|˞|↘︎|↗︎|·|→|‿)/v.test(grapheme)) return { done: false, state: this.modifierState };
        else return this.acceptToken;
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
        if (grapheme === "{") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class LeftBracket extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "[") return "LEFT_BRACKET";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "[") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class LeftParen extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "(") return "LEFT_PAREN";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "(") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class Number extends FiniteStateMachine {
    constructor() {
        super("numberState", "decimalState");
    }

    getTokenType(value) {
        if (/^\d+(\.\d+)?$/u.test(value)) return "NUMBER";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (/\d/u.test(grapheme)) return { done: false, state: this.numberState };
        else return this.rejectToken;
    }

    numberState(grapheme) {
        if (/\d/u.test(grapheme)) return { done: false, state: this.numberState };
        else if (grapheme === ".") return { done: false, state: this.decimalState };
        else return this.acceptToken;
    }
    
    decimalState(grapheme) {
        if (/\d/u.test(grapheme)) return { done: false, state: this.numberState };
        else return this.rejectToken;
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
        if (grapheme === ".") return this.acceptToken;
        else return this.rejectToken;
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
        else return this.rejectToken;
    }

    pState(grapheme) {
        if (grapheme === "h") return { done: false, state: this.hState };
        else return this.rejectToken;
    }

    hState(grapheme) {
        if (grapheme === "o") return { done: false, state: this.oState };
        else return this.rejectToken;
    }

    oState(grapheme) {
        if (grapheme === "n") return { done: false, state: this.nState };
        else return this.rejectToken;
    }

    nState(grapheme) {
        if (grapheme === "e") return { done: false, state: this.eState };
        else return this.rejectToken;
    }

    eState(grapheme) {
        if (grapheme === "m") return { done: false, state: this.mState };
        else if (grapheme === "s") return { done: false, state: this.completedState };
        else return this.rejectToken;
    }

    mState(grapheme) {
        if (grapheme === "e") return { done: false, state: this.eState };
        else return this.rejectToken;
    }

    completedState() {
        return this.acceptToken;
    }
}

export class Plus extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "+") return "PLUS";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "+") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class QMark extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "?") return "QMARK";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "?") return this.acceptToken;
        else return this.rejectToken;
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
        if (grapheme === "}") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class RightBracket extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "]") return "RIGHT_BRACKET";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "]") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class RightParen extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === ")") return "RIGHT_PAREN";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === ")") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class Rules extends FiniteStateMachine {
    constructor() {
        super("rState", "uState", "lState", "eState", "completedState");
    }

    getTokenType(value) {
        if (value === "Rules") return "RULES";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "R") return { done: false, state: this.rState };
        else return this.rejectToken;
    }

    rState(grapheme) {
        if (grapheme === "u") return { done: false, state: this.uState };
        else return this.rejectToken;
    }

    uState(grapheme) {
        if (grapheme === "l") return { done: false, state: this.lState };
        else return this.rejectToken;
    }

    lState(grapheme) {
        if (grapheme === "e") return { done: false, state: this.eState };
        else return this.rejectToken;
    }

    eState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.completedState };
        else return this.rejectToken;
    }

    completedState() {
        return this.acceptToken;
    }
}

export class Semicolon extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === ";") return "SEMICOLON";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === ";") return this.acceptToken;
        else return this.rejectToken;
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
        if (grapheme === "/") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class Star extends FiniteStateMachine {
    constructor() {
        super();
    }

    getTokenType(value) {
        if (value === "*") return "STAR";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "*") return this.acceptToken;
        else return this.rejectToken;
    }
}

export class Syllables extends FiniteStateMachine {
    constructor() {
        super("s1State", "yState", "lState", "aState", "bState", "s2State", "completedState");
    }

    getTokenType(value) {
        if (value === "Syllables") return "SYLLABLES";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "S") return { done: false, state: this.s1State };
        else return this.rejectToken;
    }

    s1State(grapheme) {
        if (grapheme === "y") return { done: false, state: this.yState};
        else return this.rejectToken;
    }

    yState(grapheme) {
        if (grapheme === "l") return { done: false, state: this.lState };
        else return this.rejectToken;
    }

    lState(grapheme) {
        if (grapheme === "l") return { done: false, state: this.lState };
        else if (grapheme === "a") return { done: false, state: this.aState };
        else if (grapheme === "e") return { done: false, state: this.s2State };
        else return this.rejectToken;
    }

    aState(grapheme) {
        if (grapheme === "b") return { done: false, state: this.bState };
        else return this.rejectToken;
    }

    bState(grapheme) {
        if (grapheme === "l") return { done: false, state: this.lState };
        else return this.rejectToken;
    }

    s2State(grapheme) {
        if (grapheme === "s") return { done: false, state: this.completedState};
        else return this.rejectToken;
    }

    completedState() {
        return this.acceptToken;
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
        else return this.rejectToken;
    }

    whitespaceState(grapheme) {
        if (/\s/u.test(grapheme)) return { done: false, state: this.whitespaceState };
        else return this.acceptToken;
    }
}

export class Words extends FiniteStateMachine {
    constructor() {
        super("wState", "oState", "rState", "dState", "completedState");
    }

    getTokenType(value) {
        if (value === "Words") return "WORDS";
        else return "UNDEFINED";
    }

    initialState(grapheme) {
        if (grapheme === "W") return { done: false, state: this.wState };
        else return this.rejectToken;
    }

    wState(grapheme) {
        if (grapheme === "o") return { done: false, state: this.oState };
        else return this.rejectToken;
    }

    oState(grapheme) {
        if (grapheme === "r") return { done: false, state: this.rState };
        else return this.rejectToken;
    }

    rState(grapheme) {
        if (grapheme === "d") return { done: false, state: this.dState };
        else return this.rejectToken;
    }

    dState(grapheme) {
        if (grapheme === "s") return { done: false, state: this.completedState };
        else return this.rejectToken;
    }

    completedState() {
        return this.acceptToken;
    }
}