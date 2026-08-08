export interface AnalysisResult {
  complexity: {
    time: string;
    space: string;
    confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  patterns: string[];
  warnings: Array<{
    line?: number;
    message: string;
    type: 'WARNING' | 'ERROR' | 'INFO';
  }>;
  stats: {
    lines: number;
    functions: number;
    loops: number;
    nestedLoops: number;
    conditions: number;
    variables: number;
    arrays: number;
    collections: number;
    recursion: number;
    maxNestingDepth: number;
  };
  explanations: Array<{
    finding: string;
    what: string;
    why: string;
    how: string;
    improvement?: string;
  }>;
  optimizationIdea?: {
    current: string;
    possible: string;
    explanation: string;
  };
}

export interface LanguageAnalyzer {
  analyze(code: string): AnalysisResult;
}
