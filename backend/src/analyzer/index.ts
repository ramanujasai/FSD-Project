import { LanguageAnalyzer, AnalysisResult } from './types';
import { JavaAnalyzer } from './javaAnalyzer';
import { CppAnalyzer, PythonAnalyzer } from './cppAnalyzer'; // imported from above

export class AnalyzerEngine {
  public static analyze(code: string, language: string): AnalysisResult {
    let analyzer: LanguageAnalyzer;

    switch (language.toLowerCase()) {
      case 'java':
        analyzer = new JavaAnalyzer();
        break;
      case 'cpp':
      case 'c++':
        analyzer = new CppAnalyzer();
        break;
      case 'python':
        analyzer = new PythonAnalyzer();
        break;
      default:
        // fallback
        analyzer = new JavaAnalyzer();
    }

    try {
        return analyzer.analyze(code);
    } catch (e) {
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
