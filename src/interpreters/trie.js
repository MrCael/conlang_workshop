export class IdentifierError extends Error {
    constructor(message, options) {
        super(message, options);

        this.name = this.constructor.name;

        if (Error.captureStackTrace) Error.captureStackTrace(this, this.constructor);
    }
}

export class Trie {
    constructor() {
        this.root = this.createNode();
    }

    createNode() {
        return { children: new Map(), identifier: null };
    }

    insert(graphemes) {
        const identifier = graphemes.join("");
        let node = this.root;

        for (const grapheme of graphemes) {
            if (!node.children.has(grapheme)) node.children.set(grapheme, this.createNode());

            node = node.children.get(grapheme);
        }

        if (node.identifier !== null) throw new IdentifierError(`Duplicate identifier: "${identifier}"`);

        node.identifier = identifier;
    }

    findMatches(graphemes, startIndex) {
        const matches = [];
        let node = this.root;

        for (let i = startIndex; i < graphemes.length; i++) {
            const grapheme = graphemes[i];

            if (!node.children.has(grapheme)) return matches; /* This used to be a break statement */

            node = node.children.get(grapheme);

            if (node.identifier !== null) matches.push({ identifier: node.identifier, endIndex: i + 1 });
        }

        return matches;
    }
}