import React, { useState, useRef, useCallback } from 'react';
import type { Arc, Episode } from '../../../types';

// ── SVG layout ────────────────────────────────────────────────────────────────
const VW = 560, VH = 340;
const ML = 50, MR = 20, MT = 24, MB = 44;
const PW = VW - ML - MR; // 490
const PH = VH - MT - MB; // 272
const DX = 12, DY = 12;

const px = (x: number) => ML + (x / DX) * PW;
const py = (y: number) => MT + PH - (y / DY) * PH;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ── OLS ───────────────────────────────────────────────────────────────────────
interface Fit { b0: number; b1: number; rss: number; r2: number }

function ols(pts: [number, number][]): Fit {
  const n = pts.length;
  if (n < 2) return { b0: 0, b1: 0, rss: 0, r2: 0 };
  const xm = pts.reduce((s, p) => s + p[0], 0) / n;
  const ym = pts.reduce((s, p) => s + p[1], 0) / n;
  const sxx = pts.reduce((s, p) => s + (p[0] - xm) ** 2, 0);
  const sxy = pts.reduce((s, p) => s + (p[0] - xm) * (p[1] - ym), 0);
  const b1 = sxx < 1e-10 ? 0 : sxy / sxx;
  const b0 = ym - b1 * xm;
  const rss = pts.reduce((s, p) => { const e = p[1] - (b1 * p[0] + b0); return s + e * e; }, 0);
  const sst = pts.reduce((s, p) => s + (p[1] - ym) ** 2, 0);
  const r2 = sst < 1e-10 ? 1 : Math.max(0, 1 - rss / sst);
  return { b0, b1, rss, r2 };
}

const SEED: [number, number][] = [
  [1.2, 1.8], [2.5, 3.2], [3.8, 3.6], [4.5, 5.0],
  [5.3, 5.4], [6.1, 6.8], [7.2, 7.3], [8.4, 8.9],
  [9.0, 8.4], [10.2, 10.6],
];

// ── Drag hook ─────────────────────────────────────────────────────────────────
function useDrag(
  pts: [number, number][],
  setPts: React.Dispatch<React.SetStateAction<[number, number][]>>,
  svgRef: React.RefObject<SVGSVGElement>,
) {
  const [drag, setDrag] = useState<number | null>(null);

  const toData = useCallback((e: React.MouseEvent): [number, number] | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (VH / r.height);
    return [clamp((sx - ML) / PW * DX, 0, DX), clamp((MT + PH - sy) / PH * DY, 0, DY)];
  }, [svgRef]);

  const onDown = useCallback((i: number) => setDrag(i), []);
  const onMove = useCallback((e: React.MouseEvent) => {
    if (drag === null) return;
    const pt = toData(e);
    if (pt) setPts(prev => prev.map((p, i) => i === drag ? pt : p));
  }, [drag, toData, setPts]);
  const onUp = useCallback(() => setDrag(null), []);

  return { drag, onDown, onMove, onUp };
}

// ── Chart ─────────────────────────────────────────────────────────────────────
interface ChartProps {
  pts: [number, number][]; fit: Fit; residuals: boolean;
  svgRef: React.RefObject<SVGSVGElement>;
  drag: number | null;
  onDown: (i: number) => void;
  onMove: (e: React.MouseEvent) => void;
  onUp: () => void;
  onClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
  onCtx?: (i: number, e: React.MouseEvent) => void;
}

const TICKS = [0, 2, 4, 6, 8, 10, 12];

const Chart: React.FC<ChartProps> = ({ pts, fit, residuals, svgRef, drag, onDown, onMove, onUp, onClick, onCtx }) => {
  const { b0, b1 } = fit;
  return (
    <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg"
      onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp} onClick={onClick}
      style={{ cursor: drag !== null ? 'grabbing' : onClick ? 'crosshair' : 'default' }}>
      <defs>
        <clipPath id="lrv-clip">
          <rect x={ML} y={MT} width={PW} height={PH} />
        </clipPath>
      </defs>

      {TICKS.map(v => (
        <g key={v}>
          <line x1={px(v)} y1={MT} x2={px(v)} y2={MT + PH} className="mlv-grid" />
          <line x1={ML} y1={py(v)} x2={ML + PW} y2={py(v)} className="mlv-grid" />
          <text x={px(v)} y={MT + PH + 16} className="mlv-tick" textAnchor="middle">{v}</text>
          {v > 0 && <text x={ML - 7} y={py(v) + 4} className="mlv-tick" textAnchor="end">{v}</text>}
        </g>
      ))}

      <line x1={ML} y1={MT} x2={ML} y2={MT + PH} className="mlv-axis" />
      <line x1={ML} y1={MT + PH} x2={ML + PW} y2={MT + PH} className="mlv-axis" />
      <text x={ML + PW / 2} y={VH - 5} className="mlv-axis-lbl" textAnchor="middle">x</text>
      <text x={13} y={MT + PH / 2 + 4} className="mlv-axis-lbl" textAnchor="middle"
        transform={`rotate(-90,13,${MT + PH / 2})`}>y</text>

      {residuals && pts.length >= 2 && pts.map(([x, y], i) => (
        <line key={i} clipPath="url(#lrv-clip)"
          x1={px(x)} y1={py(y)} x2={px(x)} y2={py(b1 * x + b0)}
          className="mlv-residual" />
      ))}

      {pts.length >= 2 && (
        <line clipPath="url(#lrv-clip)"
          x1={px(0)} y1={py(b0)} x2={px(DX)} y2={py(b1 * DX + b0)}
          className="mlv-regline" />
      )}

      {pts.map(([x, y], i) => (
        <circle key={i} cx={px(x)} cy={py(y)} r={7}
          className={`mlv-pt${drag === i ? ' mlv-pt-drag' : ''}`}
          onMouseDown={e => { e.stopPropagation(); onDown(i); }}
          onContextMenu={onCtx ? e => { e.preventDefault(); onCtx(i, e); } : undefined}
          style={{ cursor: 'grab' }}
        />
      ))}

      {pts.length >= 2 && (
        <g>
          <rect x={ML + PW - 132} y={MT + 6} width={130} height={20} rx={2} className="mlv-eq-bg" />
          <text x={ML + PW - 67} y={MT + 20} className="mlv-eq" textAnchor="middle">
            ŷ = {b1.toFixed(2)}x {b0 >= 0 ? '+' : '−'} {Math.abs(b0).toFixed(2)}
          </text>
        </g>
      )}
    </svg>
  );
};

// ── Shared pieces ─────────────────────────────────────────────────────────────
const Metrics: React.FC<{ fit: Fit; n: number }> = ({ fit, n }) => (
  <div className="mlv-metrics">
    {([
      { n: fit.b1.toFixed(3), l: 'β₁  slope' },
      { n: fit.b0.toFixed(3), l: 'β₀  intercept' },
      { n: fit.rss.toFixed(2), l: 'RSS' },
      { n: (fit.r2 * 100).toFixed(1) + '%', l: 'R²' },
      { n: String(n), l: 'n' },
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
);

// ── SIGNAL ────────────────────────────────────────────────────────────────────
export const S1E1Signal: React.FC<{ arc: Arc | null; episode: Episode | null }> = () => {
  const [pts, setPts] = useState<[number, number][]>(SEED);
  const [res, setRes] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null!);
  const fit = ols(pts);
  const { drag, onDown, onMove, onUp } = useDrag(pts, setPts, svgRef);

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">
          Linear Regression finds the <em className="mlv-em">best-fit line</em> through data.
        </h2>
        <p className="mlv-sub">Drag any point — the line, equation, and metrics update instantly.</p>
      </div>

      <div className="mlv-canvas">
        <Chart pts={pts} fit={fit} residuals={res} svgRef={svgRef}
          drag={drag} onDown={onDown} onMove={onMove} onUp={onUp} />
      </div>

      <Metrics fit={fit} n={pts.length} />

      <div className="mlv-ctrl-row">
        <button type="button" className={`mlv-toggle${res ? ' mlv-toggle-on' : ''}`}
          onClick={() => setRes(v => !v)}>
          {res ? '◉ RESIDUALS' : '○ RESIDUALS'}
        </button>
        <button type="button" className="mlv-ghost" onClick={() => setPts(SEED)}>RESET</button>
      </div>

      <div className="mlv-concepts">
        {([
          { icon: '↕', text: 'Each dashed vertical line is a residual — the prediction error at that point. OLS (Ordinary Least Squares) finds the unique line that minimizes the sum of squared residuals.' },
          { icon: 'Σ', text: 'RSS = Σ(yᵢ − ŷᵢ)². Drag any point far from the line. Watch RSS spike. The OLS formula solves this minimization analytically — no iteration needed.' },
          { icon: 'R²', text: 'R² measures how much variance the line explains. R² = 1 − RSS/TSS. R²=1 is a perfect fit; R²=0 means the model does no better than predicting the mean.' },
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
export const S1E1Playground: React.FC = () => {
  const [pts, setPts] = useState<[number, number][]>([]);
  const [res, setRes] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null!);
  const fit = ols(pts);
  const { drag, onDown, onMove, onUp } = useDrag(pts, setPts, svgRef);

  const handleClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (drag !== null) return;
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (VH / r.height);
    if (sx < ML || sx > ML + PW || sy < MT || sy > MT + PH) return;
    setPts(prev => [...prev, [
      clamp((sx - ML) / PW * DX, 0.1, DX - 0.1),
      clamp((MT + PH - sy) / PH * DY, 0.1, DY - 0.1),
    ]]);
  }, [drag]);

  const handleCtx = useCallback((i: number, e: React.MouseEvent) => {
    e.preventDefault();
    setPts(prev => prev.filter((_, idx) => idx !== i));
  }, []);

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Build your own dataset.</h2>
        <p className="mlv-sub">Click to add points · Right-click a point to remove · Drag to reposition.</p>
      </div>

      <div className="mlv-canvas" style={{ position: 'relative' }}>
        {pts.length === 0 && <div className="mlv-empty">Click anywhere on the chart to place a point</div>}
        <Chart pts={pts} fit={fit} residuals={res && pts.length >= 2} svgRef={svgRef}
          drag={drag} onDown={onDown} onMove={onMove} onUp={onUp}
          onClick={handleClick} onCtx={handleCtx} />
      </div>

      {pts.length >= 2 && <Metrics fit={fit} n={pts.length} />}

      <div className="mlv-ctrl-row">
        <button type="button" className={`mlv-toggle${res ? ' mlv-toggle-on' : ''}`}
          onClick={() => setRes(v => !v)}>
          {res ? '◉ RESIDUALS' : '○ RESIDUALS'}
        </button>
        <button type="button" className="mlv-ghost"
          onClick={() => setPts([])} disabled={pts.length === 0}>CLEAR</button>
      </div>

      {pts.length >= 4 && (
        <div className="mlv-insight">
          <span className="mlv-insight-icon">◎</span>
          <span>Try placing one point far from the cluster. A single extreme outlier can drag the whole line toward it — linear regression has no built-in outlier resistance.</span>
        </div>
      )}

      <div className="mlv-concepts">
        {([
          { icon: '↗', text: 'A positive β₁ means y increases with x. Negative β₁: y decreases. β₁ near zero: no detectable linear relationship.' },
          { icon: '⊕', text: 'RSS amplifies large errors (they are squared). One far outlier contributes more to RSS than many small errors combined.' },
          { icon: 'n', text: 'With only 2 points R²=1 always — any two points define a unique line. Add more points to get a meaningful R² estimate.' },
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
const CHAL: [number, number][] = [
  [1, 3], [2, 2.5], [3, 4.2], [5, 5.1], [6, 6.8], [7, 6.3], [9, 8.4], [10, 9.1],
];

export const S1E1Synapse: React.FC = () => {
  const [b1, setB1] = useState(0);
  const [b0, setB0] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const opt = ols(CHAL);
  const yourRss = CHAL.reduce((s, [x, y]) => { const e = y - (b1 * x + b0); return s + e * e; }, 0);
  const closeness = opt.rss > 0 ? Math.max(0, 1 - (yourRss - opt.rss) / Math.max(opt.rss, 0.01)) : 1;
  const solved = closeness >= 0.95;

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Find the line yourself.</h2>
        <p className="mlv-sub">Adjust slope and intercept to minimize RSS. Match the OLS solution within 5%.</p>
      </div>

      <div className="mlv-syn-layout">
        <div className="mlv-syn-visual">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg">
            <defs><clipPath id="syn-clip"><rect x={ML} y={MT} width={PW} height={PH} /></clipPath></defs>
            {TICKS.map(v => (
              <g key={v}>
                <line x1={px(v)} y1={MT} x2={px(v)} y2={MT + PH} className="mlv-grid" />
                <line x1={ML} y1={py(v)} x2={ML + PW} y2={py(v)} className="mlv-grid" />
                <text x={px(v)} y={MT + PH + 16} className="mlv-tick" textAnchor="middle">{v}</text>
                {v > 0 && <text x={ML - 7} y={py(v) + 4} className="mlv-tick" textAnchor="end">{v}</text>}
              </g>
            ))}
            <line x1={ML} y1={MT} x2={ML} y2={MT + PH} className="mlv-axis" />
            <line x1={ML} y1={MT + PH} x2={ML + PW} y2={MT + PH} className="mlv-axis" />

            {CHAL.map(([x, y], i) => (
              <line key={i} clipPath="url(#syn-clip)"
                x1={px(x)} y1={py(y)} x2={px(x)} y2={py(b1 * x + b0)}
                className="mlv-residual" />
            ))}

            {revealed && (
              <line clipPath="url(#syn-clip)"
                x1={px(0)} y1={py(opt.b0)} x2={px(DX)} y2={py(opt.b1 * DX + opt.b0)}
                className="mlv-regline-opt" />
            )}

            <line clipPath="url(#syn-clip)"
              x1={px(0)} y1={py(b0)} x2={px(DX)} y2={py(b1 * DX + b0)}
              className="mlv-regline-yours" />

            {CHAL.map(([x, y], i) => (
              <circle key={i} cx={px(x)} cy={py(y)} r={7} className="mlv-pt" />
            ))}
          </svg>
        </div>

        <div className="mlv-syn-ctrl">
          <div className="mlv-syn-sliders">
            <div className="mlv-syn-group">
              <div className="mlv-syn-group-label">
                <span>β₁ — slope</span><span className="mlv-syn-val">{b1.toFixed(2)}</span>
              </div>
              <input type="range" className="mlv-slider" min={-3} max={3} step={0.05}
                value={b1} onChange={e => setB1(parseFloat(e.target.value))} />
            </div>
            <div className="mlv-syn-group">
              <div className="mlv-syn-group-label">
                <span>β₀ — intercept</span><span className="mlv-syn-val">{b0.toFixed(2)}</span>
              </div>
              <input type="range" className="mlv-slider" min={-5} max={10} step={0.1}
                value={b0} onChange={e => setB0(parseFloat(e.target.value))} />
            </div>
          </div>

          <div className="mlv-syn-rss">
            <div className="mlv-syn-rss-row">
              <span>YOUR RSS</span>
              <span className="mlv-syn-rss-n">{yourRss.toFixed(2)}</span>
            </div>
            <div className="mlv-syn-rss-row">
              <span>OPTIMAL RSS</span>
              <span className="mlv-syn-rss-n mlv-syn-rss-opt">{opt.rss.toFixed(2)}</span>
            </div>
            <div className="mlv-syn-prog-label">
              <span>CLOSENESS</span>
              <span className={solved ? 'mlv-syn-prog-ok' : ''}>{(closeness * 100).toFixed(0)}%</span>
            </div>
            <div className="mlv-syn-prog-track">
              <div className={`mlv-syn-prog-bar${solved ? ' mlv-syn-prog-bar-ok' : ''}`}
                style={{ width: `${Math.min(100, closeness * 100)}%` }} />
            </div>
          </div>

          {solved && (
            <div className="mlv-syn-solved">
              <div className="mlv-syn-solved-title">✓ SOLVED</div>
              <p>OLS optimal: ŷ = {opt.b1.toFixed(3)}x {opt.b0 >= 0 ? '+' : '−'} {Math.abs(opt.b0).toFixed(3)}</p>
              {!revealed && (
                <button type="button" className="mlv-toggle mlv-toggle-on"
                  onClick={() => setRevealed(true)}>OVERLAY OLS LINE</button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
