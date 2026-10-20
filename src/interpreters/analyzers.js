class Analyzer {
    constructor(_analyze) {
        this.analyze = this[_analyze];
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

    }

    analyzeWordGenerator(ast) {
        const phonemes = ast.phonemes;
        const classes = ast.classes;
        const syllables = ast.syllables;
        const words = ast.words;
        const rules = ast.rules;

        /* Phoneme Analysis */
        this.analyzePhonemes(phonemes);

        /* Class Analysis */
        this.analyzeClasses(classes, phonemes);
        this.analyzeClassDependencies(classes);

        /* Syllable Analysis */
        this.analyzeSyllables(syllables, classes, phonemes);

        /* Word Analysis */

        /* Rule Analysis */
    }

    /*
        Requirements:
        - Phonemes may not share characters
    */
    analyzePhonemes(phonemes) {
        for (const currentPhoneme of phonemes) {
            /* Check for duplicate characters */
            if (phonemes.some((phoneme) => phoneme !== currentPhoneme && phoneme.character === currentPhoneme.character)) {
                this.error(currentPhoneme.lineNum, currentPhoneme.charNum, `'${currentPhoneme.character}' is already defined as a phoneme character`);
            }

            /* Check for duplicate transcription */
            // if (phonemes.some((phoneme) => phoneme !== currentPhoneme && phoneme.transcription === currentPhoneme.symbol)) {
            //     this.error(currentPhoneme.lineNum, currentPhoneme.charNum, `${currentPhoneme.symbol} is already defined as a transcription`);
            // }
        }
    }

    /*
        Requirements:
        - Classes may not share names or identifiers
        - Classes may not share identifiers with a phoneme character
    */
    analyzeClasses(classes, phonemes) {
        for (const currentClass of classes) {
            /* Check for duplicate names and identifiers */
            for (const _class of classes) {
                if (_class !== currentClass) {
                    if (_class.name === currentClass.name) {
                        this.error(currentClass.lineNum, currentClass.charNum, `'${currentClass.name}' is already defined as a class name`);
                    } else if (_class.identifier === currentClass.identifier) {
                        this.error(currentClass.lineNum, currentClass.charNum, `'${currentClass.identifier}' is already defined as a class identifier`);
                    }
                }
            }

            /* Check for conflicts with phoneme characters */
            if (phonemes.some((phoneme) => phoneme.character === currentClass.identifier)) {
                this.error(currentClass.lineNum, currentClass.charNum, `'${currentClass.identifier}' is already defined as a phoneme character`);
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

    analyzeClassDependencies(classes) {
        const rejectCycle = (_class) => {
            classState.set(_class.identifier, "VISITING");
            path.push(_class.identifier);
            console.log("classState: ", classState);

            for (const member of _class.members) {
                if (member.type !== "CLASS") continue;

                const memberState = classState.get(member.name);
                console.log("member: ", member);
                console.log("memberState: ", memberState, "\n");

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

    /* NOT YET TESTED */
    segmentIdentifiers(idSequence, trie) {
        const graphemes = splitGraphemes(idSequence); /* TODO: Bring this functionality over from the lexer */
        const length = graphemes.length;

        // ways[i] stores up to two segmentations of the suffix beginning at position i
        const ways = new Array(length + 1);

        // The empty suffix has one valid segmentation: [].
        ways[length] = [[]];

        // Calculate results from right to left.
        for (let i = length - 1; i >= 0; i--) {
            const matches = trie.findMatches(graphemes, i);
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

        const results = ways[0];

        if (results.length === 0) return { status: "FAILURE", message: `No valid segmentation for "${idSequence}".` };
        else if (results.length > 1) return { status: "AMBIGUOUS", possibilities: results };
        else return { status: "SUCCESS", references: results[0] };
    }

    /*
        Requirements:
        - Syllable structures may not share names or identifiers
        - Syllable structures may not share identifiers with classes or phoneme characters
    */
    analyzeSyllables(syllables, classes, phonemes) {
        for (const currentSyllable of syllables) {
            /* Check for duplicate names and identifiers */
            for (const syllable of syllables) {
                if (syllable !== currentSyllable) {
                    if (syllable.name === currentSyllable.name) {
                        this.error(currentSyllable.lineNum, currentSyllable.charNum, `'${currentSyllable.name}' is already defined as a syllable name`);
                    } else if (syllable.identifier === currentSyllable.identifier) {
                        this.error(currentSyllable.lineNum, currentSyllable.charNum, `'${currentSyllable.identifier}' is already defined as a syllable identifier`);
                    }
                }
            }

            /* Check for conflicts with class identifiers */
            if (classes.some((_class) => _class.identifier === currentSyllable.identifier)) {
                this.error(currentSyllable.lineNum, currentSyllable.charNum, `'${currentSyllable.identifier}' is already defined as a class identifier`);
            }

            /* Check for conflicts with phoneme characters */
            if (phonemes.some((phoneme) => phoneme.character === currentSyllable.identifier)) {
                this.error(currentSyllable.lineNum, currentSyllable.charNum, `'${currentSyllable.identifier}' is already defined as a phoneme character`);
            }

            const idTrie = new Trie();

            const traverseElement = (element) => {
                if (element.type === "CHOICE") {
                    const newAlternatives = [];

                    for (const alternative of element.alternatives) {
                        if (alternative.element.type === "ENTRY") {
                            const result = this.segmentIdentifiers(alternative.element.value, idTrie);

                            if (result.status === "SUCCESS") newAlternatives.push(...result.references);
                            else this.error();
                        }
                        else traverseElement(alternative.element);
                    }
                } else if (element.type === "REPEAT") {
                    if (element.element.type === "ENTRY") {
                        // code
                    } else traverseElement(element.element);
                }
            };

            for (const element of currentSyllable.elements) {
                traverseElement(element);
            }
        }
    }

    analyzeWords(astWords) {
        // code
    }

    analyzeRules(astRules) {
        // code
    }
}

import { WordGeneratorLexer } from "./lexers.js"
import { WordGeneratorParser } from "./parsers.js"

const lexer = new WordGeneratorLexer();
const parser = new WordGeneratorParser();
const analyzer = new WordGeneratorAnalyzer();

const input = `
Phonemes:
p, t, k, q, f, s, x / h

Classes:
Stops / S = { p, t, k, q }

Syllables:
Open / O = { CV }
`;

const tokens = lexer.run(input);
const ast = parser.run(tokens);
analyzer.run(ast);