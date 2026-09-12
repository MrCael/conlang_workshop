/* Semantic Checking and Execution */
import { WordGeneratorParser } from "./parsers.js";

class Analyzer {
    constructor(_parser, _analyze) {
        this.parser = _parser;
        this.analyze = this[_analyze];
    }

    error(lineNum, charNum, error) {
        throw new Error(`Error at line ${lineNum} character ${charNum}: ${error}`);
    }

    run(inputString) {
        const ast = this.parser.run(inputString);
        return this.analyze(ast);
    }
}

export class WordGeneratorAnalyzer extends Analyzer {
    constructor(_phonemes, _classes, _syllables, _words, _rules) {
        super(new WordGeneratorParser(), "analyzeWordGenerator");

        this.phonemes = _phonemes;
        this.classes = _classes;
        this.existingSyllables = _syllables;
        this.existingWords = _words;
        this.existingRules = _rules;
    }

    analyzeWordGenerator(ast) {
        /* Phoneme Analysis */
        this.analyzePhonemes(ast.phonemes);

        /* Class Analysis */

        /* Syllable Analysis */

        /* Word Analysis */

        /* Rule Analysis */
    }

    analyzePhonemes(astPhonemes) {
        for (const astPhoneme of astPhonemes) {
            /* Check for duplicate transcriptions */
            // if (this.existingPhonemes.some((existingPhoneme) => existingPhoneme.transcription === astPhoneme.symbol && existingPhoneme.character !== astPhoneme.name)) {
            //     this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.symbol} is already defined as a transcription`);
            // }
            /* Check for existing phonemes that have different transcriptions */
            if (this.existingPhonemes.some((existingPhoneme) => existingPhoneme.character === astPhoneme.name && existingPhoneme.transcription !== astPhoneme.symbol)) {
                this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.name} is already defined as a phoneme and it's transcription cannot be changed`);
            }
            /* Check for classes that have the same name as the AST phoneme character */
            else if (this.existingClasses.some((existingClass) => existingClass.name === astPhoneme.name)) {
                this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.name} is already defined as a class name`);
            }
            /* Check for classes that have the same identifier as the AST phoneme character */
            else if (this.existingClasses.some((existingClass) => existingClass.identifier === astPhoneme.name)) {
                this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.name} is already defined as a class identifier`);
            }

            /* If all checks pass, add the phoneme to the verifiedPhonemes array */
            this.verifiedPhonemes.push(astPhoneme);
        }
    }

    /*
        Classes CANNOT be declared inline. Inline classes must be fully defined.
    */
    analyzeClasses(astClasses) {
        for (const astClass of astClasses) {
            /*
                Cases:
                1. Phoneme definition
                2. Phoneme Reference
                4. Class Definition
                5. Class Reference 
            */
            if (astClass.classBody) { // Class Checks
                /*
                    Requirements:
                */
                if (this.existingClasses.some((existingClass) => existingClass.symbol === astClass.symbol && existingClass.name !== astClass.name)) {
                    this.error(astClass.lineNum, astClass.charNum, `${astClass.symbol} is already defined as an identifier`);
                }
            } else { // Phoneme Checks
                /*
                    Requirements:
                    1. AST Phoneme cannot have the same character but different transcription as an existing phoneme
                    2. AST phoneme cannot have the same transcription but different character as an existing phoneme
                */
            }
        }
    }

    analyzeSyllables(astSyllables) {
        // code
    }

    analyzeWords(astWords) {
        // code
    }

    analyzeRules(astRules) {
        // code
    }
}