import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { Arc, Episode } from '../../../types';

// ── SVG layout ─────────────────────────────────────────────────────────────────
const VW = 460, VH = 300, ML = 16, MR = 16, MT = 16, MB = 16;
const PW = VW - ML - MR; // 428
const PH = VH - MT - MB; // 268
const D = 1.05;

const px = (x: number) => ML + ((x + D) / (2 * D)) * PW;
const py = (y: number) => MT + PH - ((y + D) / (2 * D)) * PH;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function toDataX(clientX: number, rect: DOMRect) {
  return ((clientX - rect.left) * (VW / rect.width) - ML) / PW * (2 * D) - D;
}
function toDataY(clientY: number, rect: DOMRect) {
  return (MT + PH - (clientY - rect.top) * (VH / rect.height)) / PH * (2 * D) - D;
}

// ── Neural network (2 → H → 1, ReLU hidden, sigmoid output) ──────────────────
const H = 8;

interface NNW {
  W1: number[][];  // H × 2
  b1: number[];    // H
  W2: number[];    // H
  b2: number;
}

function randn() {
  return Math.sqrt(-2 * Math.log(Math.random() + 1e-10)) * Math.cos(2 * Math.PI * Math.random());
}

function initNN(h = H): NNW {
  const s = 0.5;
  return {
    W1: Array.from({ length: h }, () => [randn() * s, randn() * s]),
    b1: Array.from({ length: h }, () => 0),
    W2: Array.from({ length: h }, () => randn() * s),
    b2: 0,
  };
}

function sig(z: number) { return 1 / (1 + Math.exp(-z)); }
function relu(z: number) { return Math.max(0, z); }

function fwdNN(w: NNW, x: number, y: number) {
  const z1 = w.W1.map((row, i) => row[0] * x + row[1] * y + w.b1[i]);
  const h1 = z1.map(relu);
  const z2 = w.W2.reduce((s, v, i) => s + v * h1[i], 0) + w.b2;
  return { z1, h1, out: sig(z2) };
}

function stepNN(w: NNW, pts: { x: number; y: number; label: 0 | 1 }[], lr: number) {
  for (const pt of pts) {
    const { z1, h1, out } = fwdNN(w, pt.x, pt.y);
    const dz2 = out - pt.label;
    const dW2 = h1.map(h => dz2 * h);
    const db2 = dz2;
    const dh = w.W2.map(v => dz2 * v);
    const dz1 = dh.map((d, i) => d * (z1[i] > 0 ? 1 : 0));
    w.W1 = w.W1.map((row, i) => [row[0] - lr * dz1[i] * pt.x, row[1] - lr * dz1[i] * pt.y]);
    w.b1 = w.b1.map((b, i) => b - lr * dz1[i]);
    w.W2 = dW2.map((d, i) => w.W2[i] - lr * d);
    w.b2 = w.b2 - lr * db2;
  }
}

const GRID_N = 30;
const CELL_W = PW / GRID_N;
const CELL_H = PH / GRID_N;

function computeGrid(w: NNW): number[] {
  const cells: number[] = [];
  for (let row = 0; row < GRID_N; row++) {
    for (let col = 0; col < GRID_N; col++) {
      const x = -D + (col + 0.5) / GRID_N * (2 * D);
      const y = D - (row + 0.5) / GRID_N * (2 * D);
      cells.push(fwdNN(w, x, y).out);
    }
  }
  return cells;
}

function nnLoss(w: NNW, pts: { x: number; y: number; label: 0 | 1 }[]) {
  if (!pts.length) return 0;
  return pts.reduce((s, p) => {
    const o = fwdNN(w, p.x, p.y).out;
    return s - (p.label * Math.log(o + 1e-7) + (1 - p.label) * Math.log(1 - o + 1e-7));
  }, 0) / pts.length;
}

// ── Spiral dataset ────────────────────────────────────────────────────────────
function makeSpiral(n = 30) {
  const pts: { x: number; y: number; label: 0 | 1 }[] = [];
  // Seeded noise using deterministic hash
  const nr = (seed: number) => {
    const s = Math.sin(seed * 9301 + 49297) * 233280;
    return (s - Math.floor(s)) * 0.08 - 0.04;
  };
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 3.0 * Math.PI;
    const r = 0.1 + 0.85 * (i / n);
    pts.push({ x: r * Math.cos(t) + nr(i), y: r * Math.sin(t) + nr(i + 100), label: 0 });
    pts.push({ x: r * Math.cos(t + Math.PI) + nr(i + 200), y: r * Math.sin(t + Math.PI) + nr(i + 300), label: 1 });
  }
  return pts;
}

const SPIRAL = makeSpiral(28);

// ── Decision boundary canvas ──────────────────────────────────────────────────
const BgGrid: React.FC<{ grid: number[] }> = ({ grid }) => (
  <>
    {grid.map((v, idx) => {
      const row = Math.floor(idx / GRID_N), col = idx % GRID_N;
      const intensity = Math.abs(v - 0.5) * 0.7;
      return (
        <rect key={idx}
          x={ML + col * CELL_W} y={MT + row * CELL_H}
          width={CELL_W + 0.5} height={CELL_H + 0.5}
          fill={v > 0.5
            ? `rgba(0,200,90,${intensity})`
            : `rgba(255,64,96,${intensity})`
          }
        />
      );
    })}
  </>
);

// ── SIGNAL ────────────────────────────────────────────────────────────────────
export const S1E3Signal: React.FC<{ arc: Arc | null; episode: Episode | null }> = () => {
  const nnRef = useRef<NNW>(initNN());
  const [grid, setGrid] = useState<number[]>(() => computeGrid(nnRef.current));
  const [lossVal, setLossVal] = useState(0);
  const [steps, setSteps] = useState(0);
  const [running, setRunning] = useState(false);
  const rafRef = useRef<number>(0);
  const runRef = useRef(false);

  const tick = useCallback(() => {
    if (!runRef.current) return;
    for (let i = 0; i < 25; i++) stepNN(nnRef.current, SPIRAL, 0.04);
    setGrid(computeGrid(nnRef.current));
    setLossVal(nnLoss(nnRef.current, SPIRAL));
    setSteps(s => s + 25);
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    runRef.current = running;
    if (running) rafRef.current = requestAnimationFrame(tick);
    else cancelAnimationFrame(rafRef.current);
    return () => cancelAnimationFrame(rafRef.current);
  }, [running, tick]);

  const reset = () => {
    runRef.current = false;
    setRunning(false);
    cancelAnimationFrame(rafRef.current);
    nnRef.current = initNN();
    setGrid(computeGrid(nnRef.current));
    setLossVal(0);
    setSteps(0);
  };

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">
          A neural network learns a <em className="mlv-em">non-linear boundary</em> between classes.
        </h2>
        <p className="mlv-sub">
          Architecture: 2 → 8 (ReLU) → 1 (sigmoid). SGD trains on a spiral dataset.
          Press TRAIN and watch the decision boundary emerge.
        </p>
      </div>

      <div className="mlv-nn-layout">
        <div className="mlv-canvas mlv-nn-canvas">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg">
            <BgGrid grid={grid} />
            {SPIRAL.map((p, i) => (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={4.5}
                className={p.label === 1 ? 'mlv-class1-pt' : 'mlv-class0-pt'} />
            ))}
          </svg>
        </div>

        <div className="mlv-nn-side">
          <div className="mlv-nn-arch-label">// ARCHITECTURE</div>
          <div className="mlv-nn-arch">
            {[
              { name: 'INPUT', n: '2', act: '' },
              { name: 'HIDDEN', n: '8', act: 'ReLU' },
              { name: 'OUTPUT', n: '1', act: 'σ' },
            ].map((layer, i, arr) => (
              <React.Fragment key={i}>
                <div className="mlv-arch-layer">
                  <div className="mlv-arch-name">{layer.name}</div>
                  <div className="mlv-arch-n">{layer.n}</div>
                  {layer.act && <div className="mlv-arch-act">{layer.act}</div>}
                </div>
                {i < arr.length - 1 && <div className="mlv-arch-arrow">→</div>}
              </React.Fragment>
            ))}
          </div>

          <div className="mlv-nn-stats">
            <div className="mlv-metric">
              <span className="mlv-metric-n">{lossVal.toFixed(4)}</span>
              <span className="mlv-metric-l">BCE loss</span>
            </div>
            <div className="mlv-metric">
              <span className="mlv-metric-n">{steps}</span>
              <span className="mlv-metric-l">steps</span>
            </div>
          </div>

          <div className="mlv-nn-actions">
            <button type="button"
              className={`mlv-toggle${running ? ' mlv-toggle-on' : ''}`}
              onClick={() => setRunning(v => !v)}>
              {running ? '◼ STOP' : '▶ TRAIN'}
            </button>
            <button type="button" className="mlv-ghost" onClick={reset}>RESET</button>
          </div>
        </div>
      </div>

      <div className="mlv-concepts">
        {([
          { icon: '⊙', text: 'The colored background is the decision surface. Green = network predicts class 1, red = class 0. Intensity shows confidence. Watch it sharpen from random noise to structured regions.' },
          { icon: 'ReLU', text: 'ReLU activation: max(0, z). Unlike sigmoid, it does not saturate for large positive inputs — gradients flow cleanly, which is why modern networks default to ReLU.' },
          { icon: '↺', text: 'Each network starts from random weights. Hit RESET and TRAIN again — the final boundary will differ each time, but loss converges to a similar low value.' },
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
export const S1E3Playground: React.FC = () => {
  const [pts, setPts] = useState<{ x: number; y: number; label: 0 | 1 }[]>([]);
  const [mode, setMode] = useState<0 | 1>(1);
  const [running, setRunning] = useState(false);
  const nnRef = useRef<NNW>(initNN());
  const [grid, setGrid] = useState<number[]>(() => computeGrid(nnRef.current));
  const svgRef = useRef<SVGSVGElement>(null!);
  const ptsRef = useRef(pts);
  ptsRef.current = pts;
  const runRef = useRef(false);
  const rafRef = useRef<number>(0);

  const tick = useCallback(() => {
    if (!runRef.current) return;
    if (ptsRef.current.length >= 4) {
      for (let i = 0; i < 30; i++) stepNN(nnRef.current, ptsRef.current, 0.05);
      setGrid(computeGrid(nnRef.current));
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    runRef.current = running;
    if (running) rafRef.current = requestAnimationFrame(tick);
    else cancelAnimationFrame(rafRef.current);
    return () => cancelAnimationFrame(rafRef.current);
  }, [running, tick]);

  const handleClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (VH / r.height);
    if (sx < ML || sx > ML + PW || sy < MT || sy > MT + PH) return;
    const x = clamp(toDataX(e.clientX, r), -D + 0.05, D - 0.05);
    const y = clamp(toDataY(e.clientY, r), -D + 0.05, D - 0.05);
    setPts(prev => [...prev, { x, y, label: mode }]);
  }, [mode]);

  const clear = () => {
    setPts([]);
    runRef.current = false;
    setRunning(false);
    nnRef.current = initNN();
    setGrid(computeGrid(nnRef.current));
  };

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Place your own data. Train your own network.</h2>
        <p className="mlv-sub">Click to add points of each class, then press TRAIN to run gradient descent in real time.</p>
      </div>

      <div className="mlv-mode-row">
        <span className="mlv-mode-label">ADD:</span>
        <button type="button" className={`mlv-mode-btn${mode === 0 ? ' mlv-mode-0-on' : ''}`}
          onClick={() => setMode(0)}>● CLASS 0</button>
        <button type="button" className={`mlv-mode-btn${mode === 1 ? ' mlv-mode-1-on' : ''}`}
          onClick={() => setMode(1)}>● CLASS 1</button>
        <button type="button" className={`mlv-toggle${running ? ' mlv-toggle-on' : ''}`}
          onClick={() => setRunning(v => !v)} disabled={pts.length < 4}>
          {running ? '◼ STOP' : '▶ TRAIN'}
        </button>
        <button type="button" className="mlv-ghost" onClick={clear} disabled={!pts.length}>CLEAR</button>
      </div>

      <div className="mlv-canvas mlv-nn-canvas">
        <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg"
          onClick={handleClick} style={{ cursor: 'crosshair' }}>
          <BgGrid grid={grid} />
          {pts.map((p, i) => (
            <circle key={i} cx={px(p.x)} cy={py(p.y)} r={5.5}
              className={p.label === 1 ? 'mlv-class1-pt' : 'mlv-class0-pt'} />
          ))}
        </svg>
      </div>

      {pts.length < 4 && (
        <div className="mlv-insight">
          <span className="mlv-insight-icon">↗</span>
          <span>Add at least 2 points of each class, then press TRAIN to start gradient descent.</span>
        </div>
      )}
    </div>
  );
};

// ── SYNAPSE ───────────────────────────────────────────────────────────────────
const DATASETS: { name: string; pts: { x: number; y: number; label: 0 | 1 }[] }[] = [
  {
    name: 'LINEARLY SEPARABLE',
    pts: [
      { x: -.8, y: -.7, label: 0 }, { x: -.5, y: -.9, label: 0 }, { x: -.9, y: .2, label: 0 }, { x: -.3, y: -.5, label: 0 },
      { x: .6, y: .8, label: 1 }, { x: .9, y: .3, label: 1 }, { x: .4, y: .9, label: 1 }, { x: .7, y: .5, label: 1 },
    ],
  },
  {
    name: 'XOR',
    pts: [
      { x: -.7, y: -.7, label: 0 }, { x: .7, y: .7, label: 0 }, { x: -.5, y: -.5, label: 0 }, { x: .5, y: .5, label: 0 },
      { x: -.7, y: .7, label: 1 }, { x: .7, y: -.7, label: 1 }, { x: -.5, y: .5, label: 1 }, { x: .5, y: -.5, label: 1 },
    ],
  },
  {
    name: 'SPIRAL',
    pts: SPIRAL.slice(0, 36),
  },
];

const INSIGHTS: string[] = [
  'Linearly separable: even 1 hidden neuron works. The boundary is nearly a straight line.',
  'XOR cannot be solved by a single linear separator. You need at least 2 hidden neurons to create two boundaries that compose into XOR.',
  'The spiral requires many neurons to carve its curved boundary. Try hidden size 1 (fails), then 8 (works).',
];

export const S1E3Synapse: React.FC = () => {
  const [sel, setSel] = useState(1);
  const [hidSz, setHidSz] = useState(4);
  const nnRef = useRef<NNW>(initNN(hidSz));
  const [grid, setGrid] = useState<number[]>(() => computeGrid(nnRef.current));
  const [trained, setTrained] = useState(false);

  const train = () => {
    const pts = DATASETS[sel].pts;
    nnRef.current = initNN(hidSz);
    for (let e = 0; e < 2500; e++) stepNN(nnRef.current, pts, 0.05);
    setGrid(computeGrid(nnRef.current));
    setTrained(true);
  };

  const reset = (newSel?: number, newSz?: number) => {
    const s = newSel ?? sel;
    const sz = newSz ?? hidSz;
    nnRef.current = initNN(sz);
    setGrid(computeGrid(nnRef.current));
    setTrained(false);
    if (newSel !== undefined) setSel(newSel);
    if (newSz !== undefined) setHidSz(newSz);
  };

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Which problems need hidden layers?</h2>
        <p className="mlv-sub">
          Select a dataset and hidden size, then train. Observe whether the network can separate the classes.
        </p>
      </div>

      <div className="mlv-syn-layout">
        <div className="mlv-syn-visual">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg">
            <BgGrid grid={grid} />
            {DATASETS[sel].pts.map((p, i) => (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={5.5}
                className={p.label === 1 ? 'mlv-class1-pt' : 'mlv-class0-pt'} />
            ))}
          </svg>
        </div>

        <div className="mlv-syn-ctrl">
          <div className="mlv-syn-section-label">DATASET</div>
          <div className="mlv-syn-dataset-btns">
            {DATASETS.map((d, i) => (
              <button key={i} type="button"
                className={`mlv-mode-btn${sel === i ? ' mlv-mode-1-on' : ''}`}
                onClick={() => reset(i)}>
                {d.name}
              </button>
            ))}
          </div>

          <div className="mlv-syn-group" style={{ marginTop: '1.1rem' }}>
            <div className="mlv-syn-group-label">
              <span>HIDDEN SIZE</span><span className="mlv-syn-val">{hidSz}</span>
            </div>
            <input type="range" className="mlv-slider" min={1} max={16} step={1}
              value={hidSz} onChange={e => reset(undefined, parseInt(e.target.value))} />
            <div className="mlv-syn-sz-btns">
              {[1, 2, 4, 8, 16].map(v => (
                <button key={v} type="button" className="mlv-ghost mlv-ghost-xs"
                  onClick={() => reset(undefined, v)}>{v}</button>
              ))}
            </div>
          </div>

          <button type="button" className="mlv-toggle mlv-toggle-on mlv-train-btn"
            onClick={train}>
            ▶ TRAIN 2500 steps
          </button>

          {trained && (
            <div className="mlv-insight" style={{ marginTop: '0.8rem' }}>
              <span className="mlv-insight-icon">◎</span>
              <span>{INSIGHTS[sel]}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
