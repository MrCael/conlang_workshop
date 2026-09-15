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
        this.analyze(ast);
    }
}

export class WordGeneratorAnalyzer extends Analyzer {
    constructor() {
        super(new WordGeneratorParser(), "analyzeWordGenerator");

        this.phonemes = [];
        this.classes = [];
        this.syllables = [];
        this.words = [];
        this.rules = [];
    }

    analyzeWordGenerator(ast) {
        /* Phoneme Analysis */
        for (const astPhoneme of ast.phonemes) {
            this.analyzePhoneme(astPhoneme);
        }

        /* Class Analysis */
        for (const astClass of ast.classes) {
            this.analyzeClass(astClass);
        }

        this.analyzeClassDependencies(ast.classes);

        /* Syllable Analysis */

        /* Word Analysis */

        /* Rule Analysis */
    }

    analyzePhoneme(astPhoneme) {
        /* Check for duplicate transcriptions */
        // if (this.phonemes.some((phoneme) => phoneme.transcription === astPhoneme.symbol && phoneme.character !== astPhoneme.name)) {
        //     this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.symbol} is already defined as a transcription`);
        // }
        /* Check for existing phonemes that have different transcriptions */
        if (this.phonemes.some((phoneme) => phoneme.character === astPhoneme.name && phoneme.transcription !== astPhoneme.symbol)) {
            this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.name} is already defined as a phoneme and it's transcription cannot be changed`);
        }
        /* Check for classes that have the same name as the AST phoneme character */
        else if (this.classes.some((_class) => _class.name === astPhoneme.name)) {
            this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.name} is already defined as a class name`);
        }
        /* Check for classes that have the same identifier as the AST phoneme character */
        else if (this.classes.some((_class) => _class.identifier === astPhoneme.name)) {
            this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.name} is already defined as a class identifier`);
        }

        /* If all checks pass, add the AST phoneme to the phonemes array */
        this.phonemes.push({ character: astPhoneme.name, transcription: astPhoneme.symbol });
        astPhoneme.type = "PHONEME";
    }

    /*
        Classes CANNOT be declared inline. Inline classes must be fully defined.
        Figure out how to catch class dependency loops
        TODO: Maybe require class identifiers to be a single character?
    */
    analyzeClass(astClass) {
        /*
            Requirements:
            1. AST class cannot have the same identifier but different name as an existing class
            2. AST class cannot have the same name but different identifier as an existing class
            3. AST class cannot an identifier that is the same as an existing phoneme character
        */
        /* Check for duplicate identifiers */
        if (this.classes.some((_class) => _class.identifier === astClass.symbol && _class.name !== astClass.name)) {
            this.error(astClass.lineNum, astClass.charNum, `${astClass.symbol} is already defined as an identifier`);
        }
        /* Check for existing classes that have different identifiers */
        else if (this.classes.some((_class) => _class.name === astClass.name && _class.identifier !== astClass.symbol)) {
            this.error(astClass.lineNum, astClass.charNum, `${astClass.name} is already defined as a class and its identifier cannot be changed`);
        }
        /* Check for phonemes whose character matches the AST class name */
        else if (this.phonemes.some((phoneme) => phoneme.character === astClass.name)) {
            this.error(astClass.lineNum, astClass.charNum, `${astClass.name} is already defined as a phoneme character`);
        }
        /* Check for phonemes whose character matches the AST class identifier */
        else if (this.phonemes.some((phoneme) => phoneme.character === astClass.symbol)) {
            this.error(astClass.lineNum, astClass.charNum, `${astClass.symbol} is already defined as a phoneme character`);
        }

        /* If all checks pass, add the AST class to the classes array */
        this.classes.push({ name: astClass.name, identifier: astClass.symbol });
        astMember.type = "CLASS";

        /* Analyze all class members for class definitions only */
        if (astClass.classBody) {
            for (const astMember of astClass.classBody) {
                if (astClass.classBody) this.analyzeClass(astMember);
                else this.analyzePhoneme(astMember);
            }
        }
    }

    /* Figure out exactly what to pass into classes to correctly detect dependencies */
    analyzeClassDependencies(astClasses) {
        const state = new Map();
        const path = [];

        for (const astClass of astClasses) {
            if (!state.has(astClass.name)) visitClass(astClass);
        }

        function visitClass(astClass) {
            state.set(astClass.name, "visiting");
            path.push(astClass.name);

            for (const astMember of astClass.classBody) {
                /* Only check for dependency looping if the class body is defined */
                if (astMember.type === "CLASS") {
                    const astMemberState = state.get(astMember.name);

                    if (!astMemberState) visitClass(astMember);
                    /* Error here instead of returning */
                    else if (astMemberState === "visiting") {
                        const pathMembers = path.slice(path.indexOf(astMember.name)).concat(astMember.name);
                        const pathText = pathMembers.join(" > ");
                        this.error(astMember.lineNum, astMember.charNum, `Class loop detected: ${pathText}`);
                    }
                }
            }

            path.pop();
            state.set(astClass.name, "visited");
        }
    }

    analyzeSyllable(astSyllable) {
        // code
    }

    analyzeWord(astWord) {
        // code
    }

    analyzeRule(astRule) {
        // code
    }
}