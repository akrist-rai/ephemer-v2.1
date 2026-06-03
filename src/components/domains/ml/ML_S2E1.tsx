import React, { useState, useRef } from 'react';
import type { Arc, Episode } from '../../../types';

// ── Polynomial regression (via gradient descent on feature vector) ────────────
function polyPredict(coef: number[], xNorm: number) {
  return coef.reduce((s, c, j) => s + c * Math.pow(xNorm, j), 0);
}

function fitPoly(xs: number[], ys: number[], degree: number, iters = 2000, lr = 0.005): number[] {
  const xNorm = xs.map(x => (x / 5));
  let coef = Array(degree + 1).fill(0);
  for (let it = 0; it < iters; it++) {
    const dcoef = Array(degree + 1).fill(0);
    for (let i = 0; i < xs.length; i++) {
      const err = polyPredict(coef, xNorm[i]) - ys[i];
      for (let j = 0; j <= degree; j++) dcoef[j] += err * Math.pow(xNorm[i], j);
    }
    coef = coef.map((c, j) => c - lr * dcoef[j] / xs.length);
  }
  return coef;
}

// ── Fixed dataset: noisy sin curve ────────────────────────────────────────────
const N = 14;
const SRC = Array.from({ length: N }, (_, i) => {
  const x = -4.5 + i * (9 / (N - 1));
  const nr = (Math.sin(i * 1337 + 7) * 0.5) - 0.25;
  return { x, y: Math.sin(x * 0.85) * 2.5 + nr };
});
const XS = SRC.map(p => p.x);
const YS = SRC.map(p => p.y);

// ── SVG layout ─────────────────────────────────────────────────────────────────
const VW = 560, VH = 300, ML = 46, MR = 20, MT = 20, MB = 36;
const PW = VW - ML - MR, PH = VH - MT - MB;
const XLO = -5.5, XHI = 5.5, YLO = -4, YHI = 4;

const px = (x: number) => ML + ((x - XLO) / (XHI - XLO)) * PW;
const py = (y: number) => MT + PH - ((y - YLO) / (YHI - YLO)) * PH;

const DEGREES = [1, 2, 3, 4, 5, 7, 9, 12];

const CURVE_RESOLUTION = 120;
function makeCurve(coef: number[]): string {
  return Array.from({ length: CURVE_RESOLUTION + 1 }, (_, i) => {
    const x = XLO + (i / CURVE_RESOLUTION) * (XHI - XLO);
    const y = polyPredict(coef, x / 5);
    return `${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)},${py(y).toFixed(1)}`;
  }).join(' ');
}

function mse(coef: number[], xs: number[], ys: number[]) {
  return xs.reduce((s, x, i) => s + (polyPredict(coef, x / 5) - ys[i]) ** 2, 0) / xs.length;
}

const COEF_CACHE: Record<number, number[]> = {};
function getCoef(degree: number) {
  if (!COEF_CACHE[degree]) COEF_CACHE[degree] = fitPoly(XS, YS, degree);
  return COEF_CACHE[degree];
}

// ── SIGNAL ────────────────────────────────────────────────────────────────────
export const S2E1Signal: React.FC<{ arc: Arc | null; episode: Episode | null }> = () => {
  const [degree, setDegree] = useState(1);
  const coef = getCoef(degree);
  const trainMSE = mse(coef, XS, YS);
  const curvePath = makeCurve(coef);
  const idealCurvePath = makeCurve(getCoef(3));

  const label = degree <= 1 ? 'UNDERFITTING' : degree <= 4 ? 'GOOD FIT' : 'OVERFITTING';
  const labelCls = degree <= 1 ? 'mlv-bv-under' : degree <= 4 ? 'mlv-bv-good' : 'mlv-bv-over';

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">
          Model complexity determines the <em className="mlv-em">bias–variance tradeoff</em>.
        </h2>
        <p className="mlv-sub">
          Drag the degree slider. A degree-1 line underits; a degree-12 polynomial memorizes noise.
        </p>
      </div>

      <div className="mlv-bv-layout">
        <div className="mlv-canvas">
          <svg viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg">
            <defs><clipPath id="bv-clip"><rect x={ML} y={MT} width={PW} height={PH} /></clipPath></defs>

            {[-4, -2, 0, 2, 4].map(v => (
              <g key={v}>
                <line x1={px(v)} y1={MT} x2={px(v)} y2={MT + PH} className="mlv-grid" />
                <line x1={ML} y1={py(v)} x2={ML + PW} y2={py(v)} className="mlv-grid" />
                <text x={px(v)} y={MT + PH + 15} className="mlv-tick" textAnchor="middle">{v}</text>
                <text x={ML - 6} y={py(v) + 4} className="mlv-tick" textAnchor="end">{v}</text>
              </g>
            ))}
            <line x1={ML} y1={MT} x2={ML} y2={MT + PH} className="mlv-axis" />
            <line x1={ML} y1={MT + PH} x2={ML + PW} y2={MT + PH} className="mlv-axis" />

            {degree > 4 && (
              <path d={idealCurvePath} clipPath="url(#bv-clip)"
                className="mlv-regline-opt" strokeDasharray="5 3" />
            )}
            <path d={curvePath} clipPath="url(#bv-clip)" className="mlv-regline" fill="none" />

            {SRC.map((p, i) => (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={5.5} className="mlv-pt" />
            ))}
          </svg>
        </div>

        <div className="mlv-bv-side">
          <div className="mlv-bv-degree-ctrl">
            <div className="mlv-syn-group-label">
              <span>POLYNOMIAL DEGREE</span>
              <span className="mlv-syn-val">{degree}</span>
            </div>
            <input type="range" className="mlv-slider" min={1} max={12} step={1}
              value={degree} onChange={e => setDegree(parseInt(e.target.value))} />
            <div className="mlv-syn-sz-btns">
              {DEGREES.map(d => (
                <button key={d} type="button" className="mlv-ghost mlv-ghost-xs"
                  onClick={() => setDegree(d)}>{d}</button>
              ))}
            </div>
          </div>

          <div className={`mlv-bv-label ${labelCls}`}>{label}</div>

          <div className="mlv-syn-rss" style={{ marginTop: '0.8rem' }}>
            <div className="mlv-syn-rss-row">
              <span>TRAIN MSE</span>
              <span className="mlv-syn-rss-n">{trainMSE.toFixed(4)}</span>
            </div>
            <div className="mlv-syn-rss-row">
              <span>PARAMETERS</span>
              <span className="mlv-syn-rss-n">{degree + 1}</span>
            </div>
          </div>

          <div className="mlv-insight" style={{ marginTop: '0.8rem' }}>
            <span className="mlv-insight-icon">◎</span>
            <span>
              {degree <= 1
                ? 'Degree 1: a straight line cannot capture the curvature of the data. High bias.'
                : degree <= 4
                  ? 'Degree 3–4: the curve follows the underlying pattern without chasing noise. Good generalization.'
                  : 'Degree 9+: the curve passes through every training point but will perform poorly on new data. High variance.'}
            </span>
          </div>
        </div>
      </div>

      <div className="mlv-concepts">
        {([
          { icon: 'B', text: 'Bias: error from wrong assumptions. A too-simple model (underfitting) has high bias — it misses the true pattern regardless of how much data you give it.' },
          { icon: 'V', text: 'Variance: sensitivity to fluctuations in training data. A too-complex model (overfitting) has high variance — it memorizes noise and fails on new examples.' },
          { icon: '≈', text: 'The sweet spot has low bias AND low variance. For this data, degree 3–4 captures the pattern without chasing individual noisy points.' },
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

// ── PLAYGROUND / SYNAPSE: stubs ────────────────────────────────────────────────
const ComingSoon: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <div className="mlv-stub">
    <div className="mlv-stub-icon">◉</div>
    <div className="mlv-stub-title">{title}</div>
    <p className="mlv-stub-sub">{hint}</p>
  </div>
);

export const S2E1Playground: React.FC = () => {
  const [pts, setPts] = useState<{ x: number; y: number }[]>([]);
  const [degree, setDegree] = useState(1);
  const svgRef = useRef<SVGSVGElement>(null!);

  const xs = pts.map(p => p.x);
  const ys = pts.map(p => p.y);
  
  const coef = pts.length >= degree + 1 ? fitPoly(xs, ys, degree) : [];
  const trainMSE = pts.length >= degree + 1 ? mse(coef, xs, ys) : 0;
  
  let curvePath = '';
  if (coef.length > 0) {
    curvePath = Array.from({ length: CURVE_RESOLUTION + 1 }, (_, i) => {
      const x = XLO + (i / CURVE_RESOLUTION) * (XHI - XLO);
      const y = polyPredict(coef, x / 5);
      return `${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)},${py(y).toFixed(1)}`;
    }).join(' ');
  }

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (VW / r.width);
    const sy = (e.clientY - r.top) * (VH / r.height);
    if (sx < ML || sx > ML + PW || sy < MT || sy > MT + PH) return;
    
    const x = XLO + ((sx - ML) / PW) * (XHI - XLO);
    const y = YLO + ((MT + PH - sy) / PH) * (YHI - YLO);
    
    setPts(prev => [...prev, { x, y }]);
  };

  const handleCtx = (i: number, e: React.MouseEvent) => {
    e.preventDefault();
    setPts(prev => prev.filter((_, idx) => idx !== i));
  };

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Fit polynomials to your own data.</h2>
        <p className="mlv-sub">Click to add points. Adjust the degree to see how the model adapts.</p>
      </div>

      <div className="mlv-bv-layout">
        <div className="mlv-canvas">
          <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="mlv-svg" onClick={handleClick} style={{ cursor: 'crosshair' }}>
            <defs><clipPath id="bv-pg-clip"><rect x={ML} y={MT} width={PW} height={PH} /></clipPath></defs>
            {[-4, -2, 0, 2, 4].map(v => (
              <g key={v}>
                <line x1={px(v)} y1={MT} x2={px(v)} y2={MT + PH} className="mlv-grid" />
                <line x1={ML} y1={py(v)} x2={ML + PW} y2={py(v)} className="mlv-grid" />
                <text x={px(v)} y={MT + PH + 15} className="mlv-tick" textAnchor="middle">{v}</text>
                <text x={ML - 6} y={py(v) + 4} className="mlv-tick" textAnchor="end">{v}</text>
              </g>
            ))}
            <line x1={ML} y1={MT} x2={ML} y2={MT + PH} className="mlv-axis" />
            <line x1={ML} y1={MT + PH} x2={ML + PW} y2={MT + PH} className="mlv-axis" />

            {curvePath && <path d={curvePath} clipPath="url(#bv-pg-clip)" className="mlv-regline" fill="none" />}

            {pts.map((p, i) => (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={5.5} className="mlv-pt"
                onContextMenu={e => handleCtx(i, e)} style={{ cursor: 'pointer' }} />
            ))}
          </svg>
        </div>

        <div className="mlv-bv-side">
          <div className="mlv-bv-degree-ctrl">
            <div className="mlv-syn-group-label">
              <span>POLYNOMIAL DEGREE</span>
              <span className="mlv-syn-val">{degree}</span>
            </div>
            <input type="range" className="mlv-slider" min={1} max={12} step={1}
              value={degree} onChange={e => setDegree(parseInt(e.target.value))} />
            <div className="mlv-syn-sz-btns">
              {DEGREES.map(d => (
                <button key={d} type="button" className="mlv-ghost mlv-ghost-xs"
                  onClick={() => setDegree(d)}>{d}</button>
              ))}
            </div>
          </div>
          
          <button type="button" className="mlv-ghost" style={{ marginTop: '1rem', width: '100%' }} onClick={() => setPts([])}>CLEAR ALL POINTS</button>

          {pts.length >= degree + 1 && (
            <div className="mlv-syn-rss" style={{ marginTop: '0.8rem' }}>
              <div className="mlv-syn-rss-row">
                <span>TRAIN MSE</span>
                <span className="mlv-syn-rss-n">{trainMSE.toFixed(4)}</span>
              </div>
              <div className="mlv-syn-rss-row">
                <span>POINTS</span>
                <span className="mlv-syn-rss-n">{pts.length}</span>
              </div>
            </div>
          )}

          {pts.length < degree + 1 && (
            <div className="mlv-insight" style={{ marginTop: '0.8rem' }}>
              <span className="mlv-insight-icon">↗</span>
              <span>Add at least {degree + 1} points to fit a degree {degree} polynomial.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const S2E1Synapse: React.FC = () => (
  <ComingSoon
    title="Train / Test Split Challenge"
    hint="Coming in the next batch — identify whether a given train/test error pair indicates underfitting, good fit, or overfitting."
  />
);
