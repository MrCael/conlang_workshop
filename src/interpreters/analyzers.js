import { Trie } from "./trie.js"

class Analyzer {
    constructor(_analyze) {
        this.analyze = this[_analyze];
        this.segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    }

    graphemes(inputString) {
        return [...this.segmenter.segment(inputString)].map((segment) => segment.segment);
    }

    error(lineNum, charNum, error) {
        throw new Error(`Error at line ${lineNum} character ${charNum}: ${error}`);
    }

    run(ast) {
        this.analyze(ast);
    }
}

export class WordGeneratorAnalyzer extends Analyzer {
    constructor() {
        super("analyzeWordGenerator");

        this.idTrie = new Trie();
    }

    analyzeWordGenerator(ast) {
        /* Check for duplicate identifiers */
        this.buildIdTrie(ast);

        /* Class Analysis */
        this.analyzeClassSemantics(ast.classes, ast.phonemes);
        this.analyzeClassDependencies(ast.classes);

        /* Syllable Analysis */
        this.analyzeSyllableSemantics(ast.syllables);
        this.segmentStructure(ast.syllables);

        /* Word Analysis */
        this.analyzeWordSemantics(ast.words);
        this.segmentStructure(ast.words);

        /* Rule Analysis */
        this.segmentRules(ast.rules);
    }

    /*
        This function builds a trie of all valid identifiers in the AST for the ID segmentation functions
        As a byproduct, it also checks for duplicate identifiers
    */
    buildIdTrie(ast) {
        for (const phoneme of ast.phonemes) {
            this.idTrie.insert(this.graphemes(phoneme.character));
        }

        for (const _class of ast.classes) {
            this.idTrie.insert(this.graphemes(_class.identifier));
        }

        for (const syllable of ast.syllables) {
            this.idTrie.insert(this.graphemes(syllable.identifier));
        }

        for (const word of ast.words) {
            this.idTrie.insert(this.graphemes(word.identifier));
        }
    }

    /*
        Requirements:
        - Classes may not share names or identifiers
        - Classes may not share identifiers with a phoneme character
    */
    analyzeClassSemantics(classes, phonemes) {
        for (const currentClass of classes) {
            /* Check for duplicate names */
            if (classes.some((_class) => _class !== currentClass && _class.name === currentClass.name)) {
                this.error(currentClass.lineNum, currentClass.charNum, `'${currentClass.name}' is already defined as a class name`);
            }

            /* Analyze all class members */
            for (const member of currentClass.members) {
                const isPhoneme = phonemes.some((phoneme) => phoneme.character === member.name);
                const isClass = classes.some((_class) => _class.identifier === member.name);

                if (!isPhoneme && !isClass) {
                    this.error(member.lineNum, member.charNum, `'${member.name}' must be a phoneme character or a class identifier`);
                }

                /* Give members a type label for the dependency analyzer */
                if (isPhoneme) member.type = "PHONEME";
                if (isClass) member.type = "CLASS";
            }
        }
    }

    /* This function traverses the class dependency graph and throws an error if a cycle is detected */
    analyzeClassDependencies(classes) {
        const rejectCycle = (_class) => {
            classState.set(_class.identifier, "VISITING");
            path.push(_class.identifier);

            for (const member of _class.members) {
                if (member.type !== "CLASS") continue;

                const memberState = classState.get(member.name);

                if (memberState === "VISITING") {
                    const cycle = [...path.slice(path.indexOf(member.name)), member.name];
                    this.error(null, null, `Class dependency cycle detected: ${cycle.join(" -> ")}`);
                }

                if (memberState === "VISITED") continue;

                rejectCycle(classMap.get(member.name));
            }
            
            path.pop()
            classState.set(_class.identifier, "VISITED");
        }

        /* Build a map of identifiers to classes */
        const classMap = new Map();
        for (const _class of classes) {
            classMap.set(_class.identifier, _class);
        }

        const classState = new Map();
        const path = [];

        for (const _class of classes) {
            if (!classState.has(_class)) rejectCycle(_class);
        }
    }

    /*
        Requirements:
        - Syllable structures may not share names or identifiers
        - Syllable structures may not share identifiers with classes or phoneme characters
    */
    analyzeSyllableSemantics(syllables) {
        for (const currentSyllable of syllables) {
            /* Check for duplicate names */
            if (syllables.some((syllable) => syllable !== currentSyllable && syllable.name === currentSyllable.name)) {
                this.error(currentSyllable.lineNum, currentSyllable.charNum, `'${currentSyllable.name}' is already defined as a syllable structure name`);
            }
        }
    }

    /* This function traverses a section and segments all identifiers */
    segmentStructure(items) {
        const traverse = (current) => {
            switch (current.type) {
                case "ENTRY": {
                    const segmentationResult = this.segmentIdentifiers(current.value);
                    let ids;

                    if (segmentationResult.status === "SUCCESS") ids = segmentationResult.references;
                    else this.error(current.lineNum, current.charNum, segmentationResult.message);

                    return ids.map((id, index) => {
                        const isLast = index === ids.length - 1;

                        return {
                            type: "ENTRY",
                            value: id,
                            optional: isLast ? current.optional : false,
                            probability: isLast ? current.probability : null
                        };
                    });
                } case "GROUP": {
                    current.elements = traverseList(current.elements);
                    return [current];
                } case "CHOICE": {
                    current.alternatives.forEach(traverse);
                    return [current];
                } case "ALTERNATIVE": {
                    current.elements = traverseList(current.elements);
                    return [current];
                } case "REPEAT": {
                    const elements = traverse(current.element);
                    const last = elements.pop();
                    const repeated = { ...current, element: last };

                    return [...elements, repeated];
                } default: {
                    throw new Error(`Unknown element type: ${current.type}`);
                }
            }
        };

        const traverseList = (elements) => {
            return elements.flatMap(traverse);
        };

        for (const item of items) {
            item.elements = traverseList(item.elements);
        }
    }

    /* This function uses dynamic programming to segment an identifier string or throw an error if no or multiple valid segmentations are found */
    segmentIdentifiers(idSequence) {
        const graphemes = this.graphemes(idSequence);
        const length = graphemes.length;

        // ways[i] stores up to two segmentations of the suffix beginning at position i
        const ways = new Array(length + 1);

        // The empty suffix has one valid segmentation: [].
        ways[length] = [[]];

        // Calculate results from right to left.
        for (let i = length - 1; i >= 0; i--) {
            const matches = this.idTrie.findMatches(graphemes, i);
            const currentWays = [];

            for (const match of matches) {
                const suffixWays = ways[match.endIndex];

                for (const suffix of suffixWays) {
                    currentWays.push([match.identifier, ...suffix]);

                    if (currentWays.length === 2) break;
                }

                if (currentWays.length === 2) break;
            }

            ways[i] = currentWays;
        }

        const references = ways[0];

        if (references.length === 0) return { status: "FAILURE", message: `No valid segmentation for "${idSequence}"` };
        else if (references.length > 1) return { status: "FAILURE", message: `Ambiguous identifier sequence: ${idSequence}` };
        else return { status: "SUCCESS", references: references[0] };
    }

    /*
        Requirements:
        - Words may not share names or identifiers
        - Words may not share identifiers with syllable structures, classes, or phoneme characters
    */
    analyzeWordSemantics(words) {
        for (const currentWord of words) {
            /* Check for duplicate names */
            if (words.some((word) => word !== currentWord && word.name === currentWord.name)) {
                this.error(currentWord.lineNum, currentWord.charNum, `'${currentWord.name}' is already defined as a word structure name`);
            }
        }
    }

    segmentRules(rules) {
        for (const rule of rules) {
            if (rule.type === "REPLACE") {
                const inputResult = this.segmentIdentifiers(rule.input);
                if (inputResult.status === "SUCCESS") rule.input = inputResult.references;
                else this.error(rule.lineNum, rule.charNum, inputResult.message);

                const outputResult = this.segmentIdentifiers(rule.output);
                if (outputResult.status === "SUCCESS") rule.output = outputResult.references;
                else this.error(rule.lineNum, rule.charNum, outputResult.message);
            } else if (rule.type === "REJECT") {
                const segmentationResult = this.segmentIdentifiers(rule.sequence);
                if (segmentationResult.status === "SUCCESS") rule.sequence = segmentationResult.references;
                else this.error(rule.lineNum, rule.charNum, segmentationResult.message);
            } else throw new Error(`Invalid rule type: ${rule.type}`);
        }
    }
}

import { WordGeneratorLexer } from "./lexers.js"
import { WordGeneratorParser } from "./parsers.js"

const lexer = new WordGeneratorLexer();
const parser = new WordGeneratorParser();
const analyzer = new WordGeneratorAnalyzer();

const input = `
Phonemes:
    p t k q f s x h a e i o u
Classes:
    Consonants / C = { S F }
    Stops / S = { p t k q }
    Fricatives / F = { f s x h }
    Vowels / V = { a e i o u }
Syllables:
    Open / O = { [CV / VC] }
    Closed / X = { CVC }
    Long / L = { [CVV / VVC / CVVC] }
Words:
    Disyllabic / D = { OX }
    Trisyllabic / T = { OXL }
Rules:
    SF > SS
    qi!
    tx!
`;

const tokens = lexer.run(input);
const ast = parser.run(tokens);
analyzer.run(ast);
console.log(JSON.stringify(ast.rules, null, 2));