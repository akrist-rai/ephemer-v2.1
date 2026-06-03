import React, { useState } from 'react';
import type { Arc, Episode } from '../../../types';

const ComingSoon: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <div className="mlv-stub">
    <div className="mlv-stub-icon">◉</div>
    <div className="mlv-stub-title">{title}</div>
    <p className="mlv-stub-sub">{hint}</p>
  </div>
);

export const S2E2Signal: React.FC<{ arc: Arc | null; episode: Episode | null }> = () => (
  <div className="mlv-frame">
    <div className="mlv-head">
      <h2 className="mlv-headline">
        Decision Trees split data by <em className="mlv-em">information gain</em>.
      </h2>
      <p className="mlv-sub">
        A decision tree recursively partitions the feature space, choosing the split that maximally reduces entropy.
        Each leaf predicts the majority class of the training points it contains.
      </p>
    </div>

    <div className="mlv-stub">
      <div className="mlv-stub-icon">🌳</div>
      <div className="mlv-stub-title">Interactive Tree Builder</div>
      <p className="mlv-stub-sub">
        Coming in the next batch — click on a 2D dataset to watch splits form, see entropy decrease at each node,
        and control max depth to observe pruning effects.
      </p>
    </div>

    <div className="mlv-concepts">
      {([
        { icon: 'H', text: 'Entropy H(S) = −Σ pᵢ log₂(pᵢ). A perfectly pure node (all one class) has entropy 0. A 50/50 split has entropy 1 — maximum uncertainty.' },
        { icon: 'IG', text: 'Information Gain IG = H(parent) − Σ (|child|/|parent|) · H(child). The algorithm greedily picks the split with the highest IG at each node.' },
        { icon: '↓', text: 'Deep trees memorize training data (overfitting). Pruning and max-depth limits control variance — the same bias–variance tradeoff as polynomial degree.' },
      ] as { icon: string; text: string }[]).map((c, i) => (
        <div key={i} className="mlv-concept">
          <span className="mlv-concept-icon">{c.icon}</span>
          <span className="mlv-concept-text">{c.text}</span>
        </div>
      ))}
    </div>
  </div>
);

const VW = 500, VH = 300, ML = 20, MR = 20, MT = 20, MB = 20;
const PW = VW - ML - MR;
const PH = VH - MT - MB;

type Point = { x: number; y: number; label: 0 | 1 };
type SplitNode = { axis: 'x' | 'y'; val: number; left: SplitNode | null; right: SplitNode | null; label?: 0 | 1 };

function buildTree(pts: Point[], depth: number, maxDepth: number): SplitNode {
  const c0 = pts.filter(p => p.label === 0).length;
  const c1 = pts.filter(p => p.label === 1).length;
  if (depth >= maxDepth || c0 === 0 || c1 === 0 || pts.length < 2) {
    return { axis: 'x', val: 0, left: null, right: null, label: c1 > c0 ? 1 : 0 };
  }

  let bestSplit = { axis: 'x' as 'x' | 'y', val: 0, ig: -1 };
  const parentEntropy = getEntropy(c0, c1);

  for (const axis of ['x', 'y'] as const) {
    const sorted = [...pts].sort((a, b) => a[axis] - b[axis]);
    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i].label !== sorted[i + 1].label) {
        const val = (sorted[i][axis] + sorted[i + 1][axis]) / 2;
        const left = sorted.slice(0, i + 1);
        const right = sorted.slice(i + 1);
        const ig = parentEntropy - (
          (left.length / pts.length) * getEntropy(left.filter(p => p.label === 0).length, left.filter(p => p.label === 1).length) +
          (right.length / pts.length) * getEntropy(right.filter(p => p.label === 0).length, right.filter(p => p.label === 1).length)
        );
        if (ig > bestSplit.ig) bestSplit = { axis, val, ig };
      }
    }
  }

  if (bestSplit.ig <= 0) return { axis: 'x', val: 0, left: null, right: null, label: c1 > c0 ? 1 : 0 };

  const leftPts = pts.filter(p => p[bestSplit.axis] <= bestSplit.val);
  const rightPts = pts.filter(p => p[bestSplit.axis] > bestSplit.val);

  return {
    axis: bestSplit.axis,
    val: bestSplit.val,
    left: buildTree(leftPts, depth + 1, maxDepth),
    right: buildTree(rightPts, depth + 1, maxDepth)
  };
}

function getEntropy(c0: number, c1: number) {
  const total = c0 + c1;
  if (total === 0) return 0;
  const p0 = c0 / total;
  const p1 = c1 / total;
  return (p0 === 0 ? 0 : -p0 * Math.log2(p0)) + (p1 === 0 ? 0 : -p1 * Math.log2(p1));
}

function renderRegions(node: SplitNode, xMin: number, xMax: number, yMin: number, yMax: number): React.ReactNode[] {
  if (node.label !== undefined) {
    return [
      <rect key={`${xMin}-${yMin}-${xMax}-${yMax}`}
        x={ML + xMin * PW} y={MT + yMin * PH}
        width={(xMax - xMin) * PW} height={(yMax - yMin) * PH}
        fill={node.label === 1 ? 'rgba(0, 200, 90, 0.2)' : 'rgba(255, 64, 96, 0.2)'}
      />
    ];
  }
  if (node.axis === 'x') {
    return [
      ...renderRegions(node.left!, xMin, node.val, yMin, yMax),
      ...renderRegions(node.right!, node.val, xMax, yMin, yMax),
      <line key={`xl-${node.val}-${yMin}`} x1={ML + node.val * PW} y1={MT + yMin * PH} x2={ML + node.val * PW} y2={MT + yMax * PH} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
    ];
  } else {
    return [
      ...renderRegions(node.left!, xMin, xMax, yMin, node.val),
      ...renderRegions(node.right!, xMin, xMax, node.val, yMax),
      <line key={`yl-${node.val}-${xMin}`} x1={ML + xMin * PW} y1={MT + node.val * PH} x2={ML + xMax * PW} y2={MT + node.val * PH} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
    ];
  }
}

export const S2E2Playground: React.FC = () => {
  const [pts, setPts] = useState<Point[]>([]);
  const [mode, setMode] = useState<0 | 1>(1);
  const [maxDepth, setMaxDepth] = useState(3);
  const svgRef = React.useRef<SVGSVGElement>(null!);

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (VH / r.height);
    if (sx < ML || sx > ML + PW || sy < MT || sy > MT + PH) return;
    
    setPts(prev => [...prev, { x: (sx - ML) / PW, y: (sy - MT) / PH, label: mode }]);
  };

  const tree = pts.length >= 2 ? buildTree(pts, 0, maxDepth) : null;

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Interactive Decision Tree.</h2>
        <p className="mlv-sub">Click to add points. The tree greedily finds the best horizontal or vertical split to maximize information gain.</p>
      </div>

      <div className="mlv-mode-row">
        <span className="mlv-mode-label">ADD:</span>
        <button type="button" className={`mlv-mode-btn${mode === 0 ? ' mlv-mode-0-on' : ''}`}
          onClick={() => setMode(0)}>● CLASS 0</button>
        <button type="button" className={`mlv-mode-btn${mode === 1 ? ' mlv-mode-1-on' : ''}`}
          onClick={() => setMode(1)}>● CLASS 1</button>
        
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className="mlv-mode-label">MAX DEPTH: {maxDepth}</span>
          <input type="range" min={1} max={10} value={maxDepth} onChange={e => setMaxDepth(parseInt(e.target.value))} style={{ width: '100px' }} />
        </div>
        
        <button type="button" className="mlv-ghost" style={{ marginLeft: '1rem' }} onClick={() => setPts([])}>CLEAR</button>
      </div>

      <div className="mlv-canvas">
        <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg" onClick={handleClick} style={{ cursor: 'crosshair', backgroundColor: '#0a0a0a' }}>
          <rect x={ML} y={MT} width={PW} height={PH} fill="#111" stroke="#333" />
          
          {tree && renderRegions(tree, 0, 1, 0, 1)}

          {pts.map((p, i) => (
            <circle key={i} cx={ML + p.x * PW} cy={MT + p.y * PH} r={6} 
              fill={p.label === 1 ? 'var(--lime)' : 'var(--red)'}
              stroke="#000" strokeWidth={2} />
          ))}
        </svg>
      </div>
      
      {pts.length < 2 && (
        <div className="mlv-insight" style={{ marginTop: '1rem' }}>
          <span className="mlv-insight-icon">↗</span>
          <span>Add at least 2 points (preferably of different classes) to see the tree split the space.</span>
        </div>
      )}
      {pts.length >= 2 && (
        <div className="mlv-insight" style={{ marginTop: '1rem' }}>
          <span className="mlv-insight-icon">🌳</span>
          <span>Notice how every split is strictly axis-aligned. Decision trees cannot draw diagonal boundaries!</span>
        </div>
      )}
    </div>
  );
};

export const S2E2Synapse: React.FC = () => (
  <ComingSoon
    title="Entropy Calculator"
    hint="Coming in the next batch — compute information gain for candidate splits and choose the best one."
  />
);
