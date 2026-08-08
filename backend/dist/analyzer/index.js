"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyzerEngine = void 0;
const javaAnalyzer_1 = require("./javaAnalyzer");
const cppAnalyzer_1 = require("./cppAnalyzer"); // imported from above
class AnalyzerEngine {
    static analyze(code, language) {
        let analyzer;
        switch (language.toLowerCase()) {
            case 'java':
                analyzer = new javaAnalyzer_1.JavaAnalyzer();
                break;
            case 'cpp':
            case 'c++':
                analyzer = new cppAnalyzer_1.CppAnalyzer();
                break;
            case 'python':
                analyzer = new cppAnalyzer_1.PythonAnalyzer();
                break;
            default:
                // fallback
                analyzer = new javaAnalyzer_1.JavaAnalyzer();
        }
        try {
            return analyzer.analyze(code);
        }
        catch (e) {
            return {
                complexity: { time: 'Unknown', space: 'Unknown', confidence: 'LOW' },
                patterns: [],
                warnings: [{ message: 'Analysis failed due to a parsing error.', type: 'ERROR' }],
                stats: { lines: code.split('\n').length, functions: 0, loops: 0, nestedLoops: 0, conditions: 0, variables: 0, arrays: 0, collections: 0, recursion: 0, maxNestingDepth: 0 },
                explanations: []
            };
        }
    }
}
exports.AnalyzerEngine = AnalyzerEngine;
