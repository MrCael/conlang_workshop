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

        this.phonemes = [];
        this.classes = [];
        this.syllables = [];
        this.words = [];
        this.rules = [];
    }

    analyzeWordGenerator(ast) {
        /* Phoneme Analysis */
        this.analyzePhoneme(ast.phonemes);

        /* Class Analysis */
        this.analyzeClass(ast.classes);

        /* Syllable Analysis */

        /* Word Analysis */

        /* Rule Analysis */
    }

    /*
        Requirements:
        - Phonemes may not share characters
        - Phonemes may share transcriptions
    */
    analyzePhoneme(astPhonemes) {
        for (const astPhoneme of astPhonemes) {
            /* Check for duplicate phoneme */
            if (this.phonemes.some((phoneme) => phoneme.character === astPhoneme.character)) {
                this.error(astPhoneme.lineNum, astPhoneme.charNum, `'${astPhoneme.character}' is already defined as a phoneme`);
            }
            /* Check for duplicate transcription */
            // if (this.phonemes.some((phoneme) => phoneme.transcription === astPhoneme.symbol)) {
            //     this.error(astPhoneme.lineNum, astPhoneme.charNum, `${astPhoneme.symbol} is already defined as a transcription`);
            // }

            /* If all checks pass, add the AST phoneme to the phonemes array */
            this.phonemes.push({ character: astPhoneme.character, transcription: astPhoneme.transcription });
        }
    }

    /*
        Requirements:
        - Classes may not share names or identifiers
        - Classes may not share a identifier with a phoneme character
        - Classes may share an identifier with a phoneme character
        - Members are assumed to be phonemes first and classes second
        - Members that are classes must be defined before their parent

        TODO: Maybe require class identifiers to be a single character?
    */
    analyzeClass(astClasses) {
        for (const astClass of astClasses) {
            /* Check for phonemes whose character matches the AST class identifier */
            if (this.phonemes.some((phoneme) => phoneme.character === astClass.identifier)) {
                this.error(astClass.lineNum, astClass.charNum, `'${astClass.identifier}' is already defined as a phoneme character`);
            }
            /* Check for duplicate class */
            if (this.classes.some((_class) => _class.name === astClass.name)) {
                this.error(astClass.lineNum, astClass.charNum, `'${astClass.name}' is already defined as a class name`);
            }
            /* Check for duplicate identifier */
            if (this.classes.some((_class) => _class.identifier === astClass.identifier)) {
                this.error(astClass.lineNum, astClass.charNum, `'${astClass.identifier}' is already defined as an identifier`);
            }

            /* If all checks pass, add the AST class to the classes array */
            this.classes.push({ name: astClass.name, identifier: astClass.identifier, members: astClass.members });

            /* Analyze all class members */
            for (const astMember of astClass.members) {
                const isPhoneme = this.phonemes.some((phoneme) => phoneme.character === astMember.name);
                const isClass = this.classes.some((_class) => _class.identifier === astMember.name);

                if (!isPhoneme && !isClass) {
                    this.error(astMember.lineNum, astMember.charNum, `'${astMember.name}' is not a phoneme character or a class identifier`);
                }
            }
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