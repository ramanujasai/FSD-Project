import React from 'react';
import { ShieldAlert, AlertTriangle, Info, Clock, HardDrive, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';

interface AnalysisPanelProps {
  result: any;
}

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="mb-6">
    <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">{title}</h3>
    {children}
  </div>
);

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ result }) => {
  if (!result) return null;
  const { complexity, patterns, warnings, stats, explanations, optimizationIdea } = result;

  return (
    <div className="flex flex-col gap-2 pb-8">

      {/* COMPLEXITY */}
      <Section title="COMPLEXITY ESTIMATE">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-bg-panel border border-border-default rounded p-3">
            <div className="flex items-center gap-2 text-text-muted mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs">TIME</span>
            </div>
            <div className="text-lg font-mono text-accent">{complexity.time}</div>
          </div>
          <div className="bg-bg-panel border border-border-default rounded p-3">
            <div className="flex items-center gap-2 text-text-muted mb-1">
              <HardDrive className="w-4 h-4" />
              <span className="text-xs">SPACE</span>
            </div>
            <div className="text-lg font-mono text-accent">{complexity.space}</div>
          </div>
        </div>
        <div className="mt-2 text-xs text-text-muted text-right">
          Confidence: <span className={clsx("font-semibold", complexity.confidence === 'HIGH' ? 'text-status-success' : complexity.confidence === 'MEDIUM' ? 'text-status-warning' : 'text-status-error')}>{complexity.confidence}</span>
        </div>
      </Section>

      {/* PATTERNS */}
      {patterns && patterns.length > 0 && (
        <Section title="DETECTED PATTERNS">
          <div className="flex flex-wrap gap-2">
            {patterns.map((p: string, i: number) => (
              <span key={i} className="px-2.5 py-1 bg-[#161b22] border border-border-default text-text-primary text-xs font-mono rounded">
                [ {p} ]
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* WARNINGS */}
      {warnings && warnings.length > 0 && (
        <Section title="WARNINGS">
          <div className="flex flex-col gap-2">
            {warnings.map((w: any, i: number) => (
              <div key={i} className={clsx(
                "p-3 rounded border text-sm flex gap-3 items-start",
                w.type === 'ERROR' ? "bg-status-error/10 border-status-error/30 text-status-error" :
                w.type === 'WARNING' ? "bg-status-warning/10 border-status-warning/30 text-status-warning" :
                "bg-accent/10 border-accent/30 text-accent"
              )}>
                {w.type === 'ERROR' ? <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" /> :
                 w.type === 'WARNING' ? <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> :
                 <Info className="w-4 h-4 shrink-0 mt-0.5" />}
                <div>
                  {w.line && <span className="font-mono font-bold mr-2 opacity-80">Line {w.line}</span>}
                  {w.message}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* EXPLANATIONS */}
      {explanations && explanations.length > 0 && (
        <Section title="EXPLANATIONS">
          <div className="flex flex-col gap-3">
            {explanations.map((ex: any, i: number) => (
              <div key={i} className="bg-bg-panel border border-border-default rounded p-4 text-sm space-y-2 text-text-primary">
                <h4 className="font-semibold text-accent mb-2">{ex.finding}</h4>
                <p><strong className="text-text-muted">What:</strong> {ex.what}</p>
                <p><strong className="text-text-muted">Why:</strong> {ex.why}</p>
                <p><strong className="text-text-muted">How:</strong> {ex.how}</p>
                {ex.improvement && (
                  <p className="mt-2 pt-2 border-t border-border-default text-status-success">
                    <strong>Improvement:</strong> {ex.improvement}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* OPTIMIZATION */}
      {optimizationIdea && (
        <Section title="OPTIMIZATION IDEA">
           <div className="bg-[#161b22] border border-status-success/30 rounded p-4 text-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2">
                 <CheckCircle2 className="w-16 h-16 text-status-success opacity-10" />
              </div>
              <div className="flex items-center gap-4 mb-3 font-mono">
                 <div className="text-status-error line-through decoration-2 opacity-80">{optimizationIdea.current}</div>
                 <div className="text-text-muted">→</div>
                 <div className="text-status-success font-bold text-lg">{optimizationIdea.possible}</div>
              </div>
              <p className="text-text-primary leading-relaxed relative z-10">{optimizationIdea.explanation}</p>
           </div>
        </Section>
      )}

      {/* STATISTICS */}
      <div className="mt-auto border-t border-border-default pt-4">
        <h3 className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">CODE STATS</h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-text-muted font-mono">
          <div className="flex justify-between"><span>Lines</span> <span className="text-text-primary">{stats.lines}</span></div>
          <div className="flex justify-between"><span>Functions</span> <span className="text-text-primary">{stats.functions}</span></div>
          <div className="flex justify-between"><span>Loops</span> <span className="text-text-primary">{stats.loops}</span></div>
          <div className="flex justify-between"><span>Collections</span> <span className="text-text-primary">{stats.collections}</span></div>
          <div className="flex justify-between"><span>Recursion</span> <span className="text-text-primary">{stats.recursion > 0 ? 'Yes' : 'No'}</span></div>
          <div className="flex justify-between"><span>Max Nesting</span> <span className="text-text-primary">{stats.maxNestingDepth}</span></div>
        </div>
      </div>

    </div>
  );
};

export default AnalysisPanel;
