"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JavaAnalyzer = void 0;
class JavaAnalyzer {
    analyze(code) {
        const lines = code.split('\n');
        let maxNesting = 0;
        let currentNesting = 0;
        let loopCount = 0;
        let maxNestedLoopDepth = 0;
        let currentLoopDepth = 0;
        let nestedLoops = 0;
        let functions = 0;
        let conditions = 0;
        let variables = 0;
        let arrays = 0;
        let collections = 0;
        let hasRecursion = false;
        let recursiveLine = -1;
        let patterns = new Set();
        let warnings = [];
        let explanations = [];
        // Simple heuristic-based matching
        const loopRegex = /\b(for|while)\b\s*\(/g;
        const ifRegex = /\b(if|switch)\b\s*\(/g;
        const funcRegex = /\b(?:public|private|protected|static|final|native|synchronized|abstract|transient|\s)*\b[\w<>\[\]]+\s+([a-zA-Z_$][a-zA-Z\d_$]*)\s*\(/g;
        const varRegex = /\b(int|long|double|float|String|char|boolean|byte|short)\s+[a-zA-Z_$][a-zA-Z\d_$]*\s*(?:=|[;,])/g;
        const arrRegex = /\b(int|long|double|float|String|char|boolean|byte|short)\[\]\s+[a-zA-Z_$]/g;
        const newArrRegex = /new\s+(int|long|double|float|String|char|boolean|byte|short)\[/g;
        const collectionRegex = /\b(ArrayList|HashMap|HashSet|LinkedList|TreeMap|TreeSet|PriorityQueue|Stack|Vector)\b/g;
        const sortRegex = /\b(Arrays\.sort|Collections\.sort)\b/g;
        const binSearchRegex = /\bArrays\.binarySearch\b/g;
        const functionNames = new Set();
        // Pass 1: Gather functions and basics
        lines.forEach((line, i) => {
            const cleanLine = line.replace(/\/\/.*/, '').replace(/".*?"/g, '""');
            let match;
            while ((match = funcRegex.exec(cleanLine)) !== null) {
                // Exclude common keywords matched as functions mistakenly
                if (!['if', 'for', 'while', 'switch', 'catch', 'new'].includes(match[1])) {
                    functionNames.add(match[1]);
                    functions++;
                }
            }
        });
        // Pass 2: Analyze structure
        lines.forEach((line, idx) => {
            const num = idx + 1;
            const cleanLine = line.replace(/\/\/.*/, '').replace(/".*?"/g, '""');
            // Nesting (basic '{' '}')
            const openBraces = (cleanLine.match(/\{/g) || []).length;
            const closeBraces = (cleanLine.match(/\}/g) || []).length;
            if (openBraces > 0) {
                currentNesting += openBraces;
                maxNesting = Math.max(maxNesting, currentNesting);
            }
            // Variable matching
            variables += (cleanLine.match(varRegex) || []).length;
            arrays += (cleanLine.match(arrRegex) || []).length;
            if (newArrRegex.test(cleanLine))
                arrays++;
            collections += (cleanLine.match(collectionRegex) || []).length;
            conditions += (cleanLine.match(ifRegex) || []).length;
            // Loop counting and nesting
            const loopsOnLine = (cleanLine.match(loopRegex) || []).length;
            if (loopsOnLine > 0) {
                loopCount += loopsOnLine;
                currentLoopDepth += loopsOnLine;
                maxNestedLoopDepth = Math.max(maxNestedLoopDepth, currentLoopDepth);
                if (currentLoopDepth > 1) {
                    nestedLoops++;
                    patterns.add('NESTED LOOP');
                    if (currentLoopDepth === 2 && maxNestedLoopDepth === 2) {
                        warnings.push({ line: num, message: 'Nested loop detected. Potential O(N²) time complexity.', type: 'WARNING' });
                    }
                }
            }
            if (closeBraces > 0) {
                // Heuristic: decrement loop depth loosely if we close a brace.
                // Real parsing needs AST, but this is a heuristic.
                currentLoopDepth = Math.max(0, currentLoopDepth - closeBraces);
                currentNesting = Math.max(0, currentNesting - closeBraces);
            }
            // Check Recursion
            functionNames.forEach(fn => {
                // Naive check if function is called (ignores context)
                const fnCall = new RegExp(`\\b${fn}\\s*\\(`, 'g');
                // Usually recursive if it's called inside the body, hard to know exact body without AST.
                // Let's just flag if we see it multiple times or in a specific way.
                if (fnCall.test(cleanLine) && functions > 0) {
                    hasRecursion = true;
                    if (recursiveLine === -1)
                        recursiveLine = num;
                }
            });
            // Patterns
            if (cleanLine.includes('HashMap') || cleanLine.includes('HashSet'))
                patterns.add('HASH MAP');
            if (sortRegex.test(cleanLine))
                patterns.add('SORTING');
            if (binSearchRegex.test(cleanLine))
                patterns.add('BINARY SEARCH');
            if (cleanLine.includes('Scanner') && cleanLine.includes('System.in')) {
                warnings.push({ line: num, message: 'java.util.Scanner can be slow for large I/O in competitive programming. Consider BufferedReader.', type: 'INFO' });
            }
        });
        if (hasRecursion) {
            patterns.add('RECURSION');
        }
        // Estimate Complexity
        let estTime = 'O(N)';
        let estSpace = 'O(1)';
        let confidence = 'MEDIUM';
        if (maxNestedLoopDepth >= 3) {
            estTime = 'O(N³)';
            confidence = 'MEDIUM';
        }
        else if (maxNestedLoopDepth === 2) {
            estTime = 'O(N²)';
            if (patterns.has('SORTING')) {
                estTime = 'O(N² log N) or O(N²)';
            }
        }
        else if (maxNestedLoopDepth === 1) {
            if (patterns.has('SORTING'))
                estTime = 'O(N log N)';
            else if (patterns.has('BINARY SEARCH'))
                estTime = 'O(log N) to O(N)';
            else
                estTime = 'O(N)';
        }
        else {
            estTime = 'O(1)';
            if (hasRecursion)
                estTime = 'O(N) (recursive)';
        }
        if (arrays > 0 || collections > 0 || patterns.has('HASH MAP')) {
            estSpace = 'O(N)';
        }
        if (maxNestedLoopDepth >= 2 && arrays > 1) {
            estSpace = 'O(N) or O(N²)';
        }
        if (patterns.has('NESTED LOOP')) {
            explanations.push({
                finding: 'Nested Loops',
                what: 'A loop inside another loop was detected.',
                why: 'It multiplies the iterations. If both loops depend on N, it results in N * N operations.',
                how: 'Execution time grows quadratically. N=100,000 will take roughly 10^10 operations (TLE).',
                improvement: 'Consider HashMaps, sorting, or two-pointers to flatten the logic to O(N) or O(N log N).'
            });
        }
        let optimizationIdea;
        if (maxNestedLoopDepth === 2 && patterns.has('HASH MAP') === false) {
            optimizationIdea = {
                current: 'O(N²)',
                possible: 'O(N)',
                explanation: 'Many O(N²) nested loops searching for pairs can be optimized to O(N) using a HashMap or HashSet to store seen elements.'
            };
        }
        return {
            complexity: { time: estTime, space: estSpace, confidence },
            patterns: Array.from(patterns),
            warnings,
            stats: {
                lines: lines.length,
                functions,
                loops: loopCount,
                nestedLoops,
                conditions,
                variables,
                arrays,
                collections,
                recursion: hasRecursion ? 1 : 0,
                maxNestingDepth: maxNesting
            },
            explanations,
            optimizationIdea
        };
    }
}
exports.JavaAnalyzer = JavaAnalyzer;
