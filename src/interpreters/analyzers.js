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
        /* Analysis Setup */
        this.buildTrie(ast);

        /* Phoneme Analysis */
        this.analyzePhonemeSemantics(ast.phonemes);

        /* Class Analysis */
        this.analyzeClassSemantics(ast.classes, ast.phonemes);
        this.analyzeClassDependencies(ast.classes);

        /* Syllable Analysis */
        this.analyzeSyllableSemantics(ast.syllables, ast.classes, ast.phonemes);
        this.segmentSection(ast.syllables);

        /* Word Analysis */
        this.analyzeWordSemantics(ast.words, ast.syllables, ast.classes, ast.phonemes);
        this.segmentSection(ast.words)

        /* Rule Analysis */
    }

    /*
        Requirements:
        - Phonemes may not share characters
    */
    analyzePhonemeSemantics(phonemes) {
        for (const currentPhoneme of phonemes) {
            /* Check for duplicate characters */
            if (phonemes.some((phoneme) => phoneme !== currentPhoneme && phoneme.character === currentPhoneme.character)) {
                this.error(currentPhoneme.lineNum, currentPhoneme.charNum, `'${currentPhoneme.character}' is already defined as a phoneme character`);
            }
        }
    }

    /*
        Requirements:
        - Classes may not share names or identifiers
        - Classes may not share identifiers with a phoneme character
    */
    analyzeClassSemantics(classes, phonemes) {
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
    analyzeSyllableSemantics(syllables, classes, phonemes) {
        for (const currentSyllable of syllables) {
            /* Check for duplicate names and identifiers */
            for (const syllable of syllables) {
                if (syllable !== currentSyllable) {
                    if (syllable.name === currentSyllable.name) {
                        this.error(currentSyllable.lineNum, currentSyllable.charNum, `'${currentSyllable.name}' is already defined as a syllable structure name`);
                    } else if (syllable.identifier === currentSyllable.identifier) {
                        this.error(currentSyllable.lineNum, currentSyllable.charNum, `'${currentSyllable.identifier}' is already defined as a syllable structure identifier`);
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
        }
    }

    buildTrie(ast) {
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

        /* Rule identifiers? */
    }

    segmentSection(items) {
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
                }

                case "GROUP":
                    current.elements = traverseList(current.elements);
                    return [current];

                case "CHOICE":
                    current.alternatives.forEach(traverse);
                    return [current];

                case "ALTERNATIVE":
                    current.elements = traverseList(current.elements);
                    return [current];

                case "REPEAT": {
                    const elements = traverse(current.element);
                    const last = elements.pop();
                    const repeated = { ...current, element: last };

                    return [...elements, repeated];
                }

                default:
                    throw new Error(`Unknown element type: ${current.type}`);
            }
        };

        const traverseList = (elements) => {
            return elements.flatMap(traverse);
        };

        for (const item of items) {
            item.elements = traverseList(item.elements);
        }
    }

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
    analyzeWordSemantics(words, syllables, classes, phonemes) {
        for (const currentWord of words) {
            /* Check for duplicate names and identifiers */
            for (const word of words) {
                if (word !== currentWord) {
                    if (word.name === currentWord.name) {
                        this.error(currentWord.lineNum, currentWord.charNum, `'${currentWord.name}' is already defined as a word structure name`);
                    } else if (word.identifier === currentWord.identifier) {
                        this.error(currentWord.lineNum, currentWord.charNum, `'${currentWord.identifier}' is already defined as a word structure identifier`);
                    }
                }
            }

            /* Check for conflicts with syllable structure identifiers */
            if (syllables.some((syllable) => syllable.identifier === currentWord.identifier)) {
                this.error(currentWord.lineNum, currentWord.charNum, `'${currentWord.identifier}' is already defined as a syllable structure identifier`);
            }

            /* Check for conflicts with class identifiers */
            if (classes.some((_class) => _class.identifier === currentWord.identifier)) {
                this.error(currentWord.lineNum, currentWord.charNum, `'${currentWord.identifier}' is already defined as a class identifier`);
            }

            /* Check for conflicts with phoneme characters */
            if (phonemes.some((phoneme) => phoneme.character === currentWord.identifier)) {
                this.error(currentWord.lineNum, currentWord.charNum, `'${currentWord.identifier}' is already defined as a phoneme character`);
            }
        }
    }

    analyzeRuleSemantics(astRules) {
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
`;

const tokens = lexer.run(input);
const ast = parser.run(tokens);
analyzer.run(ast);
console.log(JSON.stringify(ast.words, null, 2));