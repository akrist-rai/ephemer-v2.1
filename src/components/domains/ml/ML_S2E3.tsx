import React, { useState } from 'react';
import type { Arc, Episode } from '../../../types';

// ── Attention weight visualization ────────────────────────────────────────────
function softmax(arr: number[]): number[] {
  const mx = Math.max(...arr);
  const exps = arr.map(v => Math.exp(v - mx));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(v => v / sum);
}

const TOKENS = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
const QK_LOGITS: number[][] = [
  [3.2, 0.8, 0.3, 0.1, 2.1, 0.2],
  [0.7, 4.1, 1.8, 0.4, 0.6, 0.9],
  [0.3, 1.9, 3.8, 1.2, 0.3, 1.1],
  [0.2, 0.5, 1.1, 2.4, 0.8, 1.6],
  [2.5, 0.6, 0.2, 0.9, 3.9, 0.3],
  [0.1, 0.8, 1.2, 1.5, 0.4, 3.7],
];

const ComingSoon: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <div className="mlv-stub">
    <div className="mlv-stub-icon">◉</div>
    <div className="mlv-stub-title">{title}</div>
    <p className="mlv-stub-sub">{hint}</p>
  </div>
);

// ── SIGNAL ────────────────────────────────────────────────────────────────────
export const S2E3Signal: React.FC<{ arc: Arc | null; episode: Episode | null }> = () => {
  const [temperature, setTemperature] = useState(1.0);
  const [hoveredQuery, setHoveredQuery] = useState<number | null>(0);

  const qi = hoveredQuery ?? 0;
  const scaledLogits = QK_LOGITS[qi].map(v => v / temperature);
  const weights = softmax(scaledLogits);

  const n = TOKENS.length;
  const cellSize = 52;
  const pad = 68;
  const svgW = pad + n * cellSize + 10;
  const svgH = pad + n * cellSize + 10;

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">
          Attention weights show <em className="mlv-em">which tokens a query attends to</em>.
        </h2>
        <p className="mlv-sub">
          Each row is a query token. Each cell shows the attention weight to a key token: softmax(QKᵀ / √d).
          Hover a row to inspect. Drag the temperature slider to see how it sharpens or flattens the distribution.
        </p>
      </div>

      <div className="mlv-attn-layout">
        <div className="mlv-attn-heatmap-wrap">
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="mlv-attn-svg">
            {TOKENS.map((tok, col) => (
              <text key={col}
                x={pad + col * cellSize + cellSize / 2}
                y={pad - 8}
                className="mlv-attn-label"
                textAnchor="middle">{tok}</text>
            ))}
            {TOKENS.map((tok, row) => (
              <text key={row}
                x={pad - 8}
                y={pad + row * cellSize + cellSize / 2 + 4}
                className="mlv-attn-label"
                textAnchor="end">{tok}</text>
            ))}

            {TOKENS.map((_, row) => {
              const scaledRow = QK_LOGITS[row].map(v => v / temperature);
              const rowWeights = softmax(scaledRow);
              const isHovered = row === hoveredQuery;
              return TOKENS.map((_, col) => {
                const w = rowWeights[col];
                return (
                  <g key={`${row}-${col}`}>
                    <rect
                      x={pad + col * cellSize + 1}
                      y={pad + row * cellSize + 1}
                      width={cellSize - 2}
                      height={cellSize - 2}
                      fill={`rgba(0,200,90,${w})`}
                      className={isHovered ? 'mlv-attn-cell-hi' : 'mlv-attn-cell'}
                      onMouseEnter={() => setHoveredQuery(row)}
                    />
                    {isHovered && (
                      <text
                        x={pad + col * cellSize + cellSize / 2}
                        y={pad + row * cellSize + cellSize / 2 + 4}
                        className="mlv-attn-val"
                        textAnchor="middle">
                        {w.toFixed(2)}
                      </text>
                    )}
                  </g>
                );
              });
            })}
          </svg>
        </div>

        <div className="mlv-attn-side">
          <div className="mlv-lg-panel-label">// TEMPERATURE</div>
          <div className="mlv-lg-z-ctrl">
            <span className="mlv-lg-z-label">τ =</span>
            <input type="range" className="mlv-slider" min={0.2} max={3.0} step={0.05}
              value={temperature} onChange={e => setTemperature(parseFloat(e.target.value))} />
            <span className="mlv-lg-z-val">{temperature.toFixed(2)}</span>
          </div>
          <div className="mlv-insight" style={{ marginTop: '0.6rem' }}>
            <span className="mlv-insight-icon">τ</span>
            <span>
              {temperature < 0.6
                ? 'Low temperature: distribution is sharp — the token with highest raw score dominates.'
                : temperature > 1.8
                  ? 'High temperature: distribution is flat — the model attends nearly uniformly to all tokens.'
                  : 'Temperature ≈ 1: natural distribution, balanced between focused and diffuse.'}
            </span>
          </div>

          <div className="mlv-lg-panel-label" style={{ marginTop: '1rem' }}>// QUERY: "{TOKENS[qi]}"</div>
          <div className="mlv-attn-bar-list">
            {TOKENS.map((tok, j) => (
              <div key={j} className="mlv-attn-bar-row">
                <span className="mlv-attn-bar-tok">{tok}</span>
                <div className="mlv-attn-bar-track">
                  <div className="mlv-attn-bar-fill"
                    style={{ width: `${weights[j] * 100}%` }} />
                </div>
                <span className="mlv-attn-bar-val">{weights[j].toFixed(3)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mlv-concepts">
        {([
          { icon: 'Q·K', text: 'Attention = softmax(QKᵀ / √dₖ) · V. The query Q asks "what am I looking for?" The key K says "what do I contain?" Dot product = similarity.' },
          { icon: '√d', text: 'Division by √dₖ prevents the dot products from growing large as dimension increases — which would cause softmax to saturate and produce near-zero gradients.' },
          { icon: 'τ', text: 'Temperature scales the logits before softmax. Low τ → sharp (argmax-like). High τ → flat (uniform). Transformers use τ=1 during training; lower τ sharpens at inference.' },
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

export const S2E3Playground: React.FC = () => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const PHRASE = ['The', 'robot', 'learned', 'to', 'read', 'books'];
  // Causal attention means token i can only attend to tokens j <= i.
  // We'll generate a visually interesting causal matrix.
  const n = PHRASE.length;
  const rawLogits: number[][] = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) {
      if (j > i) {
        row.push(-Infinity); // Causal mask
      } else {
        // Higher weight for recent tokens and the first token
        let val = Math.random();
        if (j === i) val += 2; 
        if (j === 0) val += 1.5;
        if (j === i - 1) val += 1.2;
        row.push(val);
      }
    }
    rawLogits.push(row);
  }

  // Softmax
  const attnWeights = rawLogits.map(row => {
    const mx = Math.max(...row.filter(v => v !== -Infinity));
    const exps = row.map(v => v === -Infinity ? 0 : Math.exp(v - mx));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map(v => v / sum);
  });

  const hi = hoveredIdx ?? (n - 1);
  const currentWeights = attnWeights[hi];

  return (
    <div className="mlv-frame">
      <div className="mlv-head">
        <h2 className="mlv-headline">Autoregressive Causal Attention.</h2>
        <p className="mlv-sub">
          In a decoder-only model like GPT, a token can only attend to itself and previous tokens. Future tokens are masked out. Hover over a token to see what it attends to.
        </p>
      </div>

      <div className="mlv-attn-layout" style={{ marginTop: '2rem' }}>
        <div className="mlv-attn-side" style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}>
          <div className="mlv-attn-bar-list" style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', justifyContent: 'center' }}>
            {PHRASE.map((tok, i) => (
              <div key={i} 
                className={`mlv-mode-btn ${hoveredIdx === i ? 'mlv-mode-1-on' : ''}`}
                onMouseEnter={() => setHoveredIdx(i)}
                style={{ cursor: 'pointer', padding: '0.5rem 1rem' }}>
                {tok}
              </div>
            ))}
          </div>

          <div className="mlv-lg-panel-label">// ATTENTION WEIGHTS FOR QUERY: "{PHRASE[hi]}"</div>
          <div className="mlv-attn-bar-list" style={{ marginTop: '1rem' }}>
            {PHRASE.map((tok, j) => {
              const w = currentWeights[j];
              const isMasked = j > hi;
              return (
                <div key={j} className="mlv-attn-bar-row" style={{ opacity: isMasked ? 0.3 : 1 }}>
                  <span className="mlv-attn-bar-tok">{tok}</span>
                  <div className="mlv-attn-bar-track" style={{ flex: 1, backgroundColor: isMasked ? 'transparent' : undefined }}>
                    {!isMasked && (
                      <div className="mlv-attn-bar-fill"
                        style={{ width: `${w * 100}%`, backgroundColor: 'var(--lime)' }} />
                    )}
                    {isMasked && <span style={{ fontSize: '0.8rem', color: '#666', marginLeft: '0.5rem' }}>MASKED (FUTURE)</span>}
                  </div>
                  <span className="mlv-attn-bar-val">{isMasked ? '0.000' : w.toFixed(3)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mlv-concepts" style={{ marginTop: '3rem' }}>
        {([
          { icon: '▲', text: 'Causal Masking: The upper triangle of the attention matrix is set to -∞ before softmax, forcing the model to only look at the past. This prevents information leakage.' },
          { icon: '1', text: 'First Token bias: Tokens often attend heavily to the very first token (like a sink) or to their immediate predecessor. This is a common pattern in LLMs.' },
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

export const S2E3Synapse: React.FC = () => (
  <ComingSoon
    title="Attention Analysis Challenge"
    hint="Coming in the next batch — given a set of attention weight matrices, identify which head captures syntax, which captures coreference, and which appears random."
  />
);
