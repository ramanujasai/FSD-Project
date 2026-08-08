"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PythonAnalyzer = exports.CppAnalyzer = void 0;
// For simplicity in this demo tool, C++ and Python analyzers will share
// the basic structure of the Java one but use different Regexes.
// In a production app, we'd use AST parsing (e.g. tree-sitter).
class CppAnalyzer {
    analyze(code) {
        // Similar heuristic approach
        const lines = code.split('\n');
        let loopCount = 0;
        let nestedLoops = 0;
        let maxNestedLoopDepth = 0;
        let currentLoopDepth = 0;
        let patterns = new Set();
        let warnings = [];
        const loopRegex = /\b(for|while)\b\s*\(/g;
        const sortRegex = /\bsort\b\s*\(/g;
        const mapRegex = /\b(unordered_map|map|unordered_set|set)\b/g;
        lines.forEach((line, idx) => {
            const cleanLine = line.replace(/\/\/.*/, '').replace(/".*?"/g, '""');
            const openBraces = (cleanLine.match(/\{/g) || []).length;
            const closeBraces = (cleanLine.match(/\}/g) || []).length;
            const loops = (cleanLine.match(loopRegex) || []).length;
            if (loops > 0) {
                loopCount += loops;
                currentLoopDepth += loops;
                maxNestedLoopDepth = Math.max(maxNestedLoopDepth, currentLoopDepth);
                if (currentLoopDepth > 1) {
                    nestedLoops++;
                    patterns.add('NESTED LOOP');
                }
            }
            currentLoopDepth = Math.max(0, currentLoopDepth - closeBraces);
            if (sortRegex.test(cleanLine))
                patterns.add('SORTING');
            if (mapRegex.test(cleanLine))
                patterns.add('HASH MAP');
            if (cleanLine.includes('endl')) {
                warnings.push({ line: idx + 1, message: 'Using "endl" flushes the stream. Use "\\n" for faster I/O.', type: 'WARNING' });
            }
        });
        let estTime = maxNestedLoopDepth >= 2 ? 'O(N²)' : (loopCount > 0 ? 'O(N)' : 'O(1)');
        if (patterns.has('SORTING'))
            estTime = maxNestedLoopDepth >= 2 ? 'O(N² log N)' : 'O(N log N)';
        return {
            complexity: { time: estTime, space: patterns.has('HASH MAP') ? 'O(N)' : 'O(1)', confidence: 'LOW' },
            patterns: Array.from(patterns),
            warnings,
            stats: { lines: lines.length, functions: 0, loops: loopCount, nestedLoops, conditions: 0, variables: 0, arrays: 0, collections: 0, recursion: 0, maxNestingDepth: 0 },
            explanations: []
        };
    }
}
exports.CppAnalyzer = CppAnalyzer;
class PythonAnalyzer {
    analyze(code) {
        const lines = code.split('\n');
        let loopCount = 0;
        let maxIndent = 0;
        let patterns = new Set();
        lines.forEach(line => {
            if (!line.trim() || line.trim().startsWith('#'))
                return;
            const indent = line.search(/\S|$/) / 4;
            maxIndent = Math.max(maxIndent, indent);
            if (/\b(for|while)\b/.test(line)) {
                loopCount++;
                if (indent > 0)
                    patterns.add('NESTED LOOP'); // Rough heuristic
            }
            if (/\b(sort|sorted)\b/.test(line))
                patterns.add('SORTING');
            if (line.includes('dict(') || /\{.*:.*\}/.test(line))
                patterns.add('HASH MAP');
        });
        return {
            complexity: { time: patterns.has('NESTED LOOP') ? 'O(N²)' : (loopCount > 0 ? 'O(N)' : 'O(1)'), space: 'O(N)', confidence: 'LOW' },
            patterns: Array.from(patterns),
            warnings: [],
            stats: { lines: lines.length, functions: 0, loops: loopCount, nestedLoops: patterns.has('NESTED LOOP') ? 1 : 0, conditions: 0, variables: 0, arrays: 0, collections: 0, recursion: 0, maxNestingDepth: maxIndent },
            explanations: []
        };
    }
}
exports.PythonAnalyzer = PythonAnalyzer;
