import React from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';

interface CodeEditorProps {
  code: string;
  language: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, language, onChange, onAnalyze }) => {
  const monaco = useMonaco();

  React.useEffect(() => {
    if (monaco) {
      monaco.editor.defineTheme('cp-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [],
        colors: {
          'editor.background': '#0B0F14',
          'editor.lineHighlightBackground': '#11161D',
          'editorLineNumber.foreground': '#484F58',
          'editorLineNumber.activeForeground': '#E6EDF3',
          'editorIndentGuide.background': '#252B33',
        }
      });
      monaco.editor.setTheme('cp-dark');
    }
  }, [monaco]);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    // Add shortcut Ctrl+Enter or Cmd+Enter to trigger analysis
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onAnalyze();
    });
  };

  return (
    <div className="flex-1 w-full h-full relative">
      <Editor
        height="100%"
        language={language === 'cpp' ? 'cpp' : language}
        value={code}
        theme="cp-dark"
        onChange={(value) => onChange(value || '')}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
          lineHeight: 22,
          padding: { top: 16, bottom: 16 },
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          formatOnPaste: true,
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true, indentation: true }
        }}
      />
    </div>
  );
};

export default CodeEditor;
