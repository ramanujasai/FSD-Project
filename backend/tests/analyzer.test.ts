import { AnalyzerEngine } from '../src/analyzer';

describe('Analyzer Engine', () => {
  it('should detect simple loop O(N)', () => {
    const code = `
      public class Main {
        public static void main(String[] args) {
          for(int i=0; i<10; i++) {
            System.out.println(i);
          }
        }
      }
    `;
    const result = AnalyzerEngine.analyze(code, 'java');
    expect(result.complexity.time).toBe('O(N)');
    expect(result.stats.loops).toBe(1);
    expect(result.stats.nestedLoops).toBe(0);
  });

  it('should detect nested loop O(N^2)', () => {
    const code = `
      public class Main {
        public static void main(String[] args) {
          for(int i=0; i<10; i++) {
            for(int j=0; j<10; j++) {
              System.out.println(i);
            }
          }
        }
      }
    `;
    const result = AnalyzerEngine.analyze(code, 'java');
    expect(result.complexity.time).toBe('O(N²)');
    expect(result.stats.loops).toBe(2);
    expect(result.stats.nestedLoops).toBe(1);
    expect(result.patterns).toContain('NESTED LOOP');
  });

  it('should detect recursion', () => {
    const code = `
      public class Main {
        public void dfs(int node) {
          dfs(node + 1);
        }
      }
    `;
    const result = AnalyzerEngine.analyze(code, 'java');
    expect(result.patterns).toContain('RECURSION');
    expect(result.stats.recursion).toBe(1);
  });

  it('should detect HashMap', () => {
    const code = `
      import java.util.HashMap;
      public class Main {
        public static void main(String[] args) {
          HashMap<Integer, Integer> map = new HashMap<>();
        }
      }
    `;
    const result = AnalyzerEngine.analyze(code, 'java');
    expect(result.patterns).toContain('HASH MAP');
    expect(result.complexity.space).toBe('O(N)');
  });
});
