import React from 'react';
import { Play, Code2, AlertTriangle, BarChart3 } from 'lucide-react';
import CodeEditor from './components/CodeEditor';
import AnalysisPanel from './components/AnalysisPanel';

function App() {
  const [code, setCode] = React.useState('// Welcome to the Competitive Programming Code Analyzer\n// Write your code here or load an example.\n\npublic class Solution {\n    public static void main(String[] args) {\n        for (int i = 0; i < 100; i++) {\n            System.out.println(i);\n        }\n    }\n}');
  const [language, setLanguage] = React.useState('java');
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language }),
      });
      if (!response.ok) throw new Error('Analysis failed.');
      const data = await response.json();
      setAnalysisResult(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadExample = (type: string) => {
    if (type === 'ON2') {
      setCode(`public class Solution {\n    public static void main(String[] args) {\n        for (int i = 0; i < 100; i++) {\n            for (int j = 0; j < 100; j++) {\n                System.out.println(i * j);\n            }\n        }\n    }\n}`);
      setLanguage('java');
    } else if (type === 'BS') {
      setCode(`public class Solution {\n    public int search(int[] nums, int target) {\n        int left = 0, right = nums.length - 1;\n        while(left <= right) {\n            int mid = left + (right - left) / 2;\n            if(nums[mid] == target) return mid;\n            if(nums[mid] < target) left = mid + 1;\n            else right = mid - 1;\n        }\n        return -1;\n    }\n}`);
      setLanguage('java');
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-14 border-b border-border-default bg-bg-panel flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2">
          <Code2 className="text-accent w-5 h-5" />
          <h1 className="font-semibold tracking-wide text-sm text-text-primary">CP CODE ANALYZER</h1>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-bg-main border border-border-default text-sm text-text-primary px-3 py-1.5 rounded focus:outline-none focus:border-accent"
          >
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="python">Python</option>
          </select>
          <div className="h-4 w-px bg-border-default"></div>
          <button onClick={() => loadExample('ON2')} className="text-xs text-text-muted hover:text-text-primary">O(N²) Example</button>
          <button onClick={() => loadExample('BS')} className="text-xs text-text-muted hover:text-text-primary">Binary Search</button>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-status-success hover:bg-[#2ea043] text-white px-4 py-1.5 rounded text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            {isAnalyzing ? 'ANALYZING...' : 'ANALYZE'}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex min-h-0">
        {/* Left Pane: Code Editor */}
        <section className="flex-1 border-r border-border-default flex flex-col bg-bg-editor">
          <CodeEditor code={code} language={language} onChange={setCode} onAnalyze={handleAnalyze} />
        </section>

        {/* Right Pane: Analysis */}
        <section className="w-[450px] bg-bg-main flex flex-col overflow-y-auto shrink-0 p-4 custom-scrollbar">
          {error && (
             <div className="bg-status-error/10 border border-status-error/30 text-status-error p-3 rounded mb-4 flex gap-2 text-sm">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
             </div>
          )}

          {!analysisResult && !error && !isAnalyzing && (
            <div className="flex-1 flex flex-col items-center justify-center text-text-muted opacity-50 space-y-4">
              <BarChart3 className="w-12 h-12" />
              <p className="text-sm">Enter code and click Analyze to see results.</p>
            </div>
          )}

          {isAnalyzing && (
            <div className="flex-1 flex items-center justify-center">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
            </div>
          )}

          {analysisResult && !isAnalyzing && (
            <AnalysisPanel result={analysisResult} />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
