import React, { useState, useRef, useCallback } from 'react';
import type { Arc, Episode } from '../../../types';

// ── 2D scatter layout ─────────────────────────────────────────────────────────
const VW = 500, VH = 300, ML = 46, MR = 18, MT = 18, MB = 36;
const PW = VW - ML - MR; // 436
const PH = VH - MT - MB; // 246
const D = 4; // domain: [-4, 4]^2

const px = (x: number) => ML + ((x + D) / (2 * D)) * PW;
const py = (y: number) => MT + PH - ((y + D) / (2 * D)) * PH;
const toDataX = (sx: number, rect: DOMRect) => ((sx - rect.left) * (VW / rect.width) - ML) / PW * (2 * D) - D;
const toDataY = (sy: number, rect: DOMRect) => (MT + PH - (sy - rect.top) * (VH / rect.height)) / PH * (2 * D) - D;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ── Logistic regression ───────────────────────────────────────────────────────
function sig(z: number) { return 1 / (1 + Math.exp(-z)); }

interface LRW { b0: number; b1: number; b2: number }

function fitLR(pts: { x: number; y: number; label: 0 | 1 }[], iters = 400, lr = 0.1): LRW {
  let b0 = 0, b1 = 0, b2 = 0;
  for (let it = 0; it < iters; it++) {
    let d0 = 0, d1 = 0, d2 = 0;
    for (const p of pts) {
      const e = sig(b0 + b1 * p.x + b2 * p.y) - p.label;
      d0 += e; d1 += e * p.x; d2 += e * p.y;
    }
    const n = pts.length;
    b0 -= lr * d0 / n; b1 -= lr * d1 / n; b2 -= lr * d2 / n;
  }
  return { b0, b1, b2 };
}

function lrAcc(pts: { x: number; y: number; label: 0 | 1 }[], w: LRW) {
  return pts.filter(p => (sig(w.b0 + w.b1 * p.x + w.b2 * p.y) >= 0.5 ? 1 : 0) === p.label).length / pts.length;
}

const SEED: { x: number; y: number; label: 0 | 1 }[] = [
  { x: -2.8, y: -2.1, label: 0 }, { x: -1.5, y: -2.8, label: 0 }, { x: -2.2, y: -0.9, label: 0 },
  { x: -3.2, y: 0.5, label: 0 }, { x: -0.8, y: -2.2, label: 0 }, { x: -1.9, y: 0.2, label: 0 },
  { x: 2.1, y: 1.8, label: 1 }, { x: 3.0, y: 0.8, label: 1 }, { x: 1.5, y: 2.6, label: 1 },
  { x: 2.8, y: -0.3, label: 1 }, { x: 1.2, y: 1.2, label: 1 }, { x: 3.2, y: 2.2, label: 1 },
];

// ── Sigmoid curve constants ───────────────────────────────────────────────────
const SW = 260, SH = 190, SML = 38, SMB = 30, SMT = 10, SMR = 10;
const SPW = SW - SML - SMR, SPH = SH - SMT - SMB;
const ZR = 6;

const sigX = (z: number) => SML + ((z + ZR) / (2 * ZR)) * SPW;
const sigY = (p: number) => SMT + SPH - p * SPH;

const SIG_PATH = (() => {
  const N = 80;
  return Array.from({ length: N + 1 }, (_, i) => {
    const z = -ZR + i * (2 * ZR) / N;
    return `${i === 0 ? 'M' : 'L'}${sigX(z).toFixed(1)},${sigY(sig(z)).toFixed(1)}`;
  }).join(' ');
})();

// ── Shared scatter SVG ────────────────────────────────────────────────────────
const ScatterSVG: React.FC<{
  pts: { x: number; y: number; label: 0 | 1 }[];
  w: LRW | null;
  svgRef?: React.RefObject<SVGSVGElement>;
  onClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
  onCtx?: (i: number, e: React.MouseEvent) => void;
  preds?: number[];
}> = ({ pts, w, svgRef, onClick, onCtx, preds }) => {
  const gridTicks = [-4, -2, 0, 2, 4];
  return (
    <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg"
      onClick={onClick} style={onClick ? { cursor: 'crosshair' } : undefined}>
      <defs><clipPath id="lg-clip"><rect x={ML} y={MT} width={PW} height={PH} /></clipPath></defs>

      {gridTicks.map(v => (
        <g key={v}>
          <line x1={px(v)} y1={MT} x2={px(v)} y2={MT + PH} className="mlv-grid" />
          <line x1={ML} y1={py(v)} x2={ML + PW} y2={py(v)} className="mlv-grid" />
          <text x={px(v)} y={MT + PH + 14} className="mlv-tick" textAnchor="middle">{v}</text>
          <text x={ML - 6} y={py(v) + 4} className="mlv-tick" textAnchor="end">{v}</text>
        </g>
      ))}
      <line x1={ML} y1={MT} x2={ML} y2={MT + PH} className="mlv-axis" />
      <line x1={ML} y1={MT + PH} x2={ML + PW} y2={MT + PH} className="mlv-axis" />
      <text x={ML + PW / 2} y={VH - 3} className="mlv-axis-lbl" textAnchor="middle">x₁</text>
      <text x={12} y={MT + PH / 2 + 4} className="mlv-axis-lbl" textAnchor="middle"
        transform={`rotate(-90,12,${MT + PH / 2})`}>x₂</text>

      {w && Math.abs(w.b2) > 0.01 && (
        <line clipPath="url(#lg-clip)"
          x1={px(-D)} y1={py(-(w.b0 + w.b1 * -D) / w.b2)}
          x2={px(D)} y2={py(-(w.b0 + w.b1 * D) / w.b2)}
          className="mlv-boundary" />
      )}

      {pts.map((p, i) => {
        const wrongRing = preds && preds[i] !== p.label;
        return (
          <g key={i}>
            {wrongRing && <circle cx={px(p.x)} cy={py(p.y)} r={12} className="mlv-pt-wrong-ring" />}
            <circle cx={px(p.x)} cy={py(p.y)} r={6.5}
              className={p.label === 1 ? 'mlv-class1-pt' : 'mlv-class0-pt'}
              style={wrongRing ? { opacity: 0.55 } : undefined}
              onContextMenu={onCtx ? e => { e.preventDefault(); onCtx(i, e); } : undefined}
            />
          </g>
        );
      })}
    </svg>
  );
};

// ── SIGNAL ────────────────────────────────────────────────────────────────────
export const S1E2Signal: React.FC<{ arc: Arc | null; episode: Episode | null }> = () => {
  const [z, setZ] = useState(0);
  const prob = sig(z);
  const w = fitLR(SEED);

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">
          Logistic Regression models <em className="mlv-em">probability</em>, not a continuous value.
        </h2>
        <p className="mlv-sub">
          It maps any input to P(y=1) ∈ (0, 1) using σ(z) = 1 / (1 + e⁻ᶻ). The decision boundary is where P = 0.5.
        </p>
      </div>

      <div className="mlv-lg-split">
        <div className="mlv-lg-left">
          <div className="mlv-lg-panel-label">// THE SIGMOID FUNCTION</div>
          <svg viewBox={`0 0 ${SW} ${SH}`} className="mlv-svg mlv-sig-svg">
            {[0.25, 0.5, 0.75].map(p => (
              <line key={p} x1={SML} y1={sigY(p)} x2={SML + SPW} y2={sigY(p)} className="mlv-grid" />
            ))}
            {[-4, -2, 0, 2, 4].map(zv => (
              <line key={zv} x1={sigX(zv)} y1={SMT} x2={sigX(zv)} y2={SMT + SPH} className="mlv-grid" />
            ))}
            <line x1={SML} y1={SMT} x2={SML} y2={SMT + SPH} className="mlv-axis" />
            <line x1={SML} y1={SMT + SPH} x2={SML + SPW} y2={SMT + SPH} className="mlv-axis" />
            <line x1={SML} y1={sigY(0.5)} x2={SML + SPW} y2={sigY(0.5)}
              className="mlv-threshold-line" strokeDasharray="4 3" />
            <text x={SML + SPW + 3} y={sigY(0.5) + 4} className="mlv-tick" style={{ fill: 'var(--ml-acc)' }}>0.5</text>
            {[-4, -2, 0, 2, 4].map(zv => (
              <text key={zv} x={sigX(zv)} y={SMT + SPH + 14} className="mlv-tick" textAnchor="middle">{zv}</text>
            ))}
            {[0, 0.5, 1].map(p => (
              <text key={p} x={SML - 4} y={sigY(p) + 4} className="mlv-tick" textAnchor="end">{p}</text>
            ))}
            <text x={SML + SPW / 2} y={SH - 2} className="mlv-axis-lbl" textAnchor="middle">z</text>
            <text x={8} y={SMT + SPH / 2} className="mlv-axis-lbl" textAnchor="middle"
              transform={`rotate(-90,8,${SMT + SPH / 2})`}>σ(z)</text>

            <path d={SIG_PATH} className="mlv-sig-path" fill="none" />

            <line x1={sigX(z)} y1={SMT} x2={sigX(z)} y2={sigY(prob)} className="mlv-sig-vline" />
            <line x1={SML} y1={sigY(prob)} x2={sigX(z)} y2={sigY(prob)} className="mlv-sig-hline" />
            <circle cx={sigX(z)} cy={sigY(prob)} r={5} className="mlv-sig-dot" />
          </svg>

          <div className="mlv-lg-z-ctrl">
            <span className="mlv-lg-z-label">z =</span>
            <input type="range" className="mlv-slider" min={-6} max={6} step={0.1}
              value={z} onChange={e => setZ(parseFloat(e.target.value))} />
            <span className="mlv-lg-z-val">{z.toFixed(1)}</span>
          </div>
          <div className={`mlv-lg-prob ${prob >= 0.5 ? 'mlv-lg-prob-1' : 'mlv-lg-prob-0'}`}>
            σ({z.toFixed(1)}) = <strong>{prob.toFixed(4)}</strong>
            <span className="mlv-lg-class-label">{prob >= 0.5 ? ' → CLASS 1' : ' → CLASS 0'}</span>
          </div>
        </div>

        <div className="mlv-lg-right">
          <div className="mlv-lg-panel-label">// DECISION BOUNDARY IN 2D</div>
          <ScatterSVG pts={SEED} w={w} />
        </div>
      </div>

      <div className="mlv-concepts">
        {([
          { icon: 'σ', text: 'σ(z) = 1/(1+e⁻ᶻ) squashes any real number to (0,1). The output is a probability: P(y=1 | input).' },
          { icon: '½', text: 'The decision boundary sits where z=0, i.e., P(y=1)=0.5. In 2D, this is the line β₀+β₁x₁+β₂x₂=0.' },
          { icon: '∇', text: 'Fitting uses gradient descent on binary cross-entropy: L = −Σ[yᵢ log pᵢ + (1−yᵢ) log(1−pᵢ)]. Each step moves β toward lower loss.' },
        ] as { icon: string; text: string }[]).map((c, i) => (
          <div key={i} className="mlv-concept">
            <span className="mlv-concept-icon">{c.icon}</span>
            <span className="mlv-concept-text">{c.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── PLAYGROUND ────────────────────────────────────────────────────────────────
export const S1E2Playground: React.FC = () => {
  const [pts, setPts] = useState<{ x: number; y: number; label: 0 | 1 }[]>([]);
  const [mode, setMode] = useState<0 | 1>(1);
  const svgRef = useRef<SVGSVGElement>(null!);

  const w = pts.filter(p => p.label === 0).length >= 2 && pts.filter(p => p.label === 1).length >= 2
    ? fitLR(pts) : null;
  const acc = w ? lrAcc(pts, w) : null;

  const handleClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const x = clamp(toDataX(e.clientX, r), -D + 0.1, D - 0.1);
    const y = clamp(toDataY(e.clientY, r), -D + 0.1, D - 0.1);
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (VH / r.height);
    if (sx < ML || sx > ML + PW || sy < MT || sy > MT + PH) return;
    setPts(prev => [...prev, { x, y, label: mode }]);
  }, [mode]);

  const handleCtx = useCallback((i: number, e: React.MouseEvent) => {
    e.preventDefault();
    setPts(prev => prev.filter((_, idx) => idx !== i));
  }, []);

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Train logistic regression interactively.</h2>
        <p className="mlv-sub">Select a class and click to add points. The decision boundary updates as you build the dataset.</p>
      </div>

      <div className="mlv-mode-row">
        <span className="mlv-mode-label">ADD:</span>
        <button type="button" className={`mlv-mode-btn${mode === 0 ? ' mlv-mode-0-on' : ''}`}
          onClick={() => setMode(0)}>● CLASS 0</button>
        <button type="button" className={`mlv-mode-btn${mode === 1 ? ' mlv-mode-1-on' : ''}`}
          onClick={() => setMode(1)}>● CLASS 1</button>
        <button type="button" className="mlv-ghost"
          onClick={() => setPts([])} disabled={!pts.length}>CLEAR</button>
      </div>

      <div className="mlv-canvas">
        <ScatterSVG pts={pts} w={w} svgRef={svgRef} onClick={handleClick} onCtx={handleCtx} />
      </div>

      {acc !== null && (
        <div className="mlv-metrics">
          {([
            { n: (acc * 100).toFixed(0) + '%', l: 'accuracy' },
            { n: String(pts.filter(p => p.label === 0).length), l: 'class 0' },
            { n: String(pts.filter(p => p.label === 1).length), l: 'class 1' },
            { n: String(pts.length), l: 'n total' },
          ] as { n: string; l: string }[]).map((m, i, arr) => (
            <React.Fragment key={i}>
              <div className="mlv-metric">
                <span className="mlv-metric-n">{m.n}</span>
                <span className="mlv-metric-l">{m.l}</span>
              </div>
              {i < arr.length - 1 && <div className="mlv-metric-div" />}
            </React.Fragment>
          ))}
        </div>
      )}

      {pts.length < 4 && (
        <div className="mlv-insight">
          <span className="mlv-insight-icon">↗</span>
          <span>Add at least 2 points of each class to see the decision boundary.</span>
        </div>
      )}

      <div className="mlv-concepts">
        {([
          { icon: '⊘', text: 'Right-click any point to remove it. Try placing points that are not linearly separable — the line will find the best compromise it can.' },
          { icon: '⟂', text: 'The boundary is always a straight line in 2D. Logistic regression is a linear classifier — it cannot learn curved boundaries.' },
          { icon: '∞', text: 'Gradient descent runs 400 steps on every click. With more data, the boundary stabilizes. With fewer points, it can wildly overfit.' },
        ] as { icon: string; text: string }[]).map((c, i) => (
          <div key={i} className="mlv-concept">
            <span className="mlv-concept-icon">{c.icon}</span>
            <span className="mlv-concept-text">{c.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── SYNAPSE ───────────────────────────────────────────────────────────────────
const SYN_RAW: { x: number; y: number; label: 0 | 1 }[] = [
  ...SEED,
  { x: -1.0, y: 1.2, label: 0 }, { x: 0.5, y: -1.5, label: 0 },
  { x: 0.8, y: 2.4, label: 1 }, { x: -0.5, y: 0.3, label: 0 },
  { x: 1.8, y: -1.1, label: 1 }, { x: -2.5, y: 1.8, label: 0 },
];
const SYN_W = fitLR(SYN_RAW, 600);
const SYN_PROBS = SYN_RAW.map(p => sig(SYN_W.b0 + SYN_W.b1 * p.x + SYN_W.b2 * p.y));

export const S1E2Synapse: React.FC = () => {
  const [thresh, setThresh] = useState(0.5);

  const preds = SYN_PROBS.map(p => p >= thresh ? 1 : 0) as (0 | 1)[];
  const TP = preds.filter((pred, i) => pred === 1 && SYN_RAW[i].label === 1).length;
  const FP = preds.filter((pred, i) => pred === 1 && SYN_RAW[i].label === 0).length;
  const TN = preds.filter((pred, i) => pred === 0 && SYN_RAW[i].label === 0).length;
  const FN = preds.filter((pred, i) => pred === 0 && SYN_RAW[i].label === 1).length;
  const prec = (TP + FP) > 0 ? TP / (TP + FP) : 0;
  const rec = (TP + FN) > 0 ? TP / (TP + FN) : 0;
  const acc = (TP + TN) / SYN_RAW.length;

  const wrongPreds = preds.map((pred, i) => pred !== SYN_RAW[i].label ? pred : -1);

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">The threshold controls the precision–recall tradeoff.</h2>
        <p className="mlv-sub">
          The model outputs probabilities. Drag the threshold and watch the confusion matrix update.
          Misclassified points are shown with a ring.
        </p>
      </div>

      <div className="mlv-syn-layout">
        <div className="mlv-syn-visual">
          <ScatterSVG
            pts={SYN_RAW}
            w={SYN_W}
            preds={wrongPreds.map((p, i) => p === -1 ? SYN_RAW[i].label : p)}
          />
          <div className="mlv-lg-z-ctrl" style={{ marginTop: '0.7rem' }}>
            <span className="mlv-lg-z-label">threshold</span>
            <input type="range" className="mlv-slider" min={0.05} max={0.95} step={0.01}
              value={thresh} onChange={e => setThresh(parseFloat(e.target.value))} />
            <span className="mlv-lg-z-val">{thresh.toFixed(2)}</span>
          </div>
        </div>

        <div className="mlv-syn-ctrl">
          <div className="mlv-conf-label">// CONFUSION MATRIX</div>
          <div className="mlv-conf-grid">
            <div />
            <div className="mlv-conf-head">PRED 0</div>
            <div className="mlv-conf-head">PRED 1</div>
            <div className="mlv-conf-side">TRUE 1</div>
            <div className="mlv-conf-cell mlv-conf-fn"><span className="mlv-conf-n">{FN}</span><span className="mlv-conf-lbl">FN</span></div>
            <div className="mlv-conf-cell mlv-conf-tp"><span className="mlv-conf-n">{TP}</span><span className="mlv-conf-lbl">TP</span></div>
            <div className="mlv-conf-side">TRUE 0</div>
            <div className="mlv-conf-cell mlv-conf-tn"><span className="mlv-conf-n">{TN}</span><span className="mlv-conf-lbl">TN</span></div>
            <div className="mlv-conf-cell mlv-conf-fp"><span className="mlv-conf-n">{FP}</span><span className="mlv-conf-lbl">FP</span></div>
          </div>

          <div className="mlv-syn-rss" style={{ marginTop: '1rem' }}>
            {([
              { n: (prec * 100).toFixed(0) + '%', l: 'Precision — TP / (TP+FP)' },
              { n: (rec * 100).toFixed(0) + '%', l: 'Recall — TP / (TP+FN)' },
              { n: (acc * 100).toFixed(0) + '%', l: 'Accuracy' },
            ] as { n: string; l: string }[]).map((m, i) => (
              <div key={i} className="mlv-syn-rss-row">
                <span>{m.l}</span><span className="mlv-syn-rss-n">{m.n}</span>
              </div>
            ))}
          </div>

          <div className="mlv-insight" style={{ marginTop: '1rem' }}>
            <span className="mlv-insight-icon">⇅</span>
            <span>
              Lower threshold → more class 1 predictions → higher recall, lower precision.<br />
              Higher threshold → fewer class 1 predictions → higher precision, lower recall.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
