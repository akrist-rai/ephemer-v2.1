import React from 'react';
import type { ComponentType } from 'react';
import type { DSAProblem } from '../../data/dsaContent';

interface DSAVisualizerProps {
  problem: DSAProblem;
  accColor: string;
}

// ── Auto-discovery ────────────────────────────────────────────────────────────
// Each visualizer in ./visualizations/ exports:
//   export const PROBLEM_ID = 'DSA_xxx_FOO';   ← links to DSA_PROBLEMS key
//   export default ComponentName;
//
// To add a new visualizer: create the file with those two exports.
// No changes needed here or in any registry.

type VizModule = {
  PROBLEM_ID?: string;
  default?: ComponentType<{ accColor: string }>;
};

const vizModules = import.meta.glob<VizModule>('./visualizations/*.tsx', { eager: true });

const VISUALIZER_REGISTRY: Record<string, ComponentType<{ accColor: string }>> = {};
for (const mod of Object.values(vizModules)) {
  if (mod.PROBLEM_ID && mod.default) {
    VISUALIZER_REGISTRY[mod.PROBLEM_ID] = mod.default;
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export const DSAVisualizer: React.FC<DSAVisualizerProps> = React.memo(({ problem, accColor }) => {
  const VisualizerComponent = VISUALIZER_REGISTRY[problem.id] ?? null;

  if (VisualizerComponent) {
    return (
      <div className="dv-wrap">
        <VisualizerComponent accColor={accColor} />
      </div>
    );
  }

  // Concept Overview fallback for non-visualized problems
  const sg = problem.studyGuide;
  return (
    <div className="dv-wrap dv-wrap--concept">
      <div className="dv-header">
        <span className="dv-header-label">// CONCEPT OVERVIEW</span>
        <span className="dv-header-concept">{sg.concept}</span>
      </div>
      <div className="dv-concept-body">
        <div className="dv-concept-tldr">
          <span className="dv-concept-tldr-label">TL;DR</span>
          {sg.tldr}
        </div>
        <div className="dv-concept-insight">
          <span className="dv-concept-insight-label">CORE PATTERN</span>
          <p>{sg.keyInsight}</p>
        </div>
        <div className="dv-concept-approaches">
          {sg.approaches.slice(0, 3).map((ap, i) => (
            <div key={i} className={`dv-approach-pill dv-approach-pill--${ap.works ? 'yes' : 'no'}`}>
              <span className="dv-approach-pill-name">{ap.name}</span>
              <span className="dv-approach-pill-time">{ap.time}</span>
              <span className="dv-approach-pill-works">{ap.works ? '✓' : '✗'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});
DSAVisualizer.displayName = 'DSAVisualizer';
