import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';

// Mock monaco editor
vi.mock('@monaco-editor/react', () => {
  return {
    default: function MockEditor() {
      return <div data-testid="monaco-editor">Mock Editor</div>;
    },
    useMonaco: () => null
  };
});

global.fetch = vi.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({
      complexity: { time: 'O(N)', space: 'O(1)', confidence: 'HIGH' },
      patterns: ['TEST PATTERN'],
      warnings: [],
      stats: { lines: 10, functions: 1, loops: 1, nestedLoops: 0, conditions: 0, variables: 1, arrays: 0, collections: 0, recursion: 0, maxNestingDepth: 1 },
      explanations: []
    }),
  } as Response)
);

describe('App Component', () => {
  it('renders the header and analyze button', () => {
    render(<App />);
    expect(screen.getByText('CP CODE ANALYZER')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ANALYZE/i })).toBeInTheDocument();
  });

  it('triggers analysis and shows result when analyze button is clicked', async () => {
    render(<App />);
    const analyzeButton = screen.getByRole('button', { name: /ANALYZE/i });

    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByText('O(N)')).toBeInTheDocument();
      expect(screen.getByText('[ TEST PATTERN ]')).toBeInTheDocument();
    });
  });
});
