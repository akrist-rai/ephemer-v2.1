import React from 'react';
import { VisualizerShell, VizStep } from './VisualizerShell';

// m=3, n=3  →  grid fills Pascal's-triangle-style  →  dp[2][2] = 6
const M = 3;
const N = 3;

const FULL: number[][] = [
  [1, 1, 1],
  [1, 2, 3],
  [1, 3, 6],
];

type Grid = (number | null)[][];

// Fill border (i=0 or j=0) always; inner cells in row-major order up to (ti,tj).
const mkGrid = (ti: number, tj: number): Grid =>
  FULL.map((row, i) =>
    row.map((val, j) => {
      if (i === 0 || j === 0) return val;
      if (ti < 0) return null;
      if (i < ti || (i === ti && j <= tj)) return val;
      return null;
    }),
  );

type UpStep = VizStep & {
  grid: Grid;
  ai: number;
  aj: number;
};

const STEPS: UpStep[] = [
  {
    ai: -1, aj: -1,
    grid: mkGrid(-1, -1),
    eq: 'dp[0][*] = dp[*][0] = 1',
    desc: 'Init: edges have exactly 1 path each (no choices — only right or only down). First row and column are all 1.',
    codeLines: [0, 1], vars: [{ n: 'm', v: '3' }, { n: 'n', v: '3' }],
    op: 'write', phase: 'Init',
  },
  {
    ai: 1, aj: 1,
    grid: mkGrid(1, 1),
    eq: 'dp[1][1] = dp[0][1] + dp[1][0] = 1 + 1 = 2',
    desc: 'Paths to (1,1): from above dp[0][1]=1 plus from left dp[1][0]=1. Total = 2.',
    codeLines: [2, 3, 4], vars: [{ n: 'i', v: '1' }, { n: 'j', v: '1' }, { n: 'dp[1][1]', v: '2' }],
    op: 'write', phase: 'Fill',
  },
  {
    ai: 1, aj: 2,
    grid: mkGrid(1, 2),
    eq: 'dp[1][2] = dp[0][2] + dp[1][1] = 1 + 2 = 3',
    desc: 'Paths to (1,2): from above dp[0][2]=1 plus from left dp[1][1]=2. Total = 3.',
    codeLines: [2, 3, 4], vars: [{ n: 'i', v: '1' }, { n: 'j', v: '2' }, { n: 'dp[1][2]', v: '3' }],
    op: 'write', phase: 'Fill',
  },
  {
    ai: 2, aj: 1,
    grid: mkGrid(2, 1),
    eq: 'dp[2][1] = dp[1][1] + dp[2][0] = 2 + 1 = 3',
    desc: 'Paths to (2,1): from above dp[1][1]=2 plus from left dp[2][0]=1. Total = 3.',
    codeLines: [2, 3, 4], vars: [{ n: 'i', v: '2' }, { n: 'j', v: '1' }, { n: 'dp[2][1]', v: '3' }],
    op: 'write', phase: 'Fill',
  },
  {
    ai: 2, aj: 2,
    grid: mkGrid(2, 2),
    eq: 'dp[2][2] = dp[1][2] + dp[2][1] = 3 + 3 = 6',
    desc: 'Paths to (2,2): from above dp[1][2]=3 plus from left dp[2][1]=3. Total = 6.',
    codeLines: [2, 3, 4], vars: [{ n: 'i', v: '2' }, { n: 'j', v: '2' }, { n: 'dp[2][2]', v: '6' }],
    op: 'write', phase: 'Fill',
  },
  {
    ai: -2, aj: -2,
    grid: mkGrid(2, 2),
    eq: 'return dp[2][2] = 6',
    desc: 'All 6 unique paths from top-left to bottom-right found.',
    codeLines: [5], vars: [{ n: 'result', v: '6' }],
    op: 'found', phase: 'Result', done: true,
  },
];

const CODE = [
  { html: '<span class="cg-kw">def</span> <span class="cg-fn">uniquePaths</span><span class="cg-op">(</span>m<span class="cg-op">,</span> n<span class="cg-op">):</span>' },
  { html: '    dp <span class="cg-op">=</span> <span class="cg-op">[[</span><span class="cg-num">1</span><span class="cg-op">] *</span> n <span class="cg-kw">for</span> _ <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span>m<span class="cg-op">)]</span>' },
  { html: '    <span class="cg-kw">for</span> i <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span><span class="cg-num">1</span><span class="cg-op">,</span> m<span class="cg-op">):</span>' },
  { html: '        <span class="cg-kw">for</span> j <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span><span class="cg-num">1</span><span class="cg-op">,</span> n<span class="cg-op">):</span>' },
  { html: '            dp<span class="cg-op">[</span>i<span class="cg-op">][</span>j<span class="cg-op">] =</span> dp<span class="cg-op">[</span>i<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">][</span>j<span class="cg-op">] +</span> dp<span class="cg-op">[</span>i<span class="cg-op">][</span>j<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">]</span>' },
  { html: '    <span class="cg-kw">return</span> dp<span class="cg-op">[</span>m<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">][</span>n<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">]</span>' },
];

const CELL = 38;
const GAP = 5;
const COL_LABELS = Array.from({ length: N }, (_, j) => j);

interface Props { accColor: string }

export const UniquePaths: React.FC<Props> = ({ accColor }) => (
  <VisualizerShell steps={STEPS} codeLines={CODE} filename="unique_paths.py" doneResult="6" accColor={accColor}>
    {(step) => {
      const s = step as UpStep;
      const isDone = s.done === true;
      const hasActive = s.ai >= 1 && s.aj >= 1;

      return (
        <>
          {/* Legend */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '.55rem' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '.62rem', color: 'rgba(255,255,255,.38)' }}>
              <span style={{ color: 'rgba(255,255,255,.22)' }}>GRID </span>
              <span style={{ color: 'rgba(255,255,255,.7)' }}>m=3 rows, n=3 cols</span>
            </div>
            {hasActive && (
              <div style={{ fontFamily: 'var(--mono)', fontSize: '.62rem', color: 'rgba(255,255,255,.38)', display: 'flex', gap: '.4rem' }}>
                <span style={{ color: '#f59e0b' }}>■</span>
                <span>source cells</span>
                <span style={{ color: '#22c55e', marginLeft: '.3rem' }}>■</span>
                <span>current cell</span>
              </div>
            )}
          </div>

          {/* Column headers */}
          <div style={{ display: 'flex', alignItems: 'center', gap: GAP, marginBottom: GAP, paddingLeft: 38 }}>
            {COL_LABELS.map(j => (
              <div key={j} style={{
                width: CELL, textAlign: 'center',
                fontFamily: 'var(--mono)', fontSize: '.62rem',
                color: j === s.aj ? '#f59e0b' : 'rgba(255,255,255,.3)',
                transition: 'color .2s',
              }}>
                col {j}
              </div>
            ))}
          </div>

          {/* Grid rows */}
          {Array.from({ length: M }, (_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: GAP, marginBottom: GAP }}>
              {/* Row label */}
              <div style={{
                width: 32, textAlign: 'right', flexShrink: 0,
                fontFamily: 'var(--mono)', fontSize: '.62rem',
                color: i === s.ai ? '#f59e0b' : 'rgba(255,255,255,.3)',
                transition: 'color .2s',
              }}>
                row {i}
              </div>

              {/* Cells */}
              {(s.grid[i] ?? []).map((val, j) => {
                const isActive = i === s.ai && j === s.aj;
                const isAbove = hasActive && i === s.ai - 1 && j === s.aj;
                const isLeft = hasActive && i === s.ai && j === s.aj - 1;
                const isEmpty = val === null;
                const isBase = i === 0 || j === 0;
                const isResult = isDone && i === M - 1 && j === N - 1;

                let cellStyle: React.CSSProperties = {};
                let extraClass = '';

                if (isActive) {
                  cellStyle = { borderColor: '#22c55e', background: 'rgba(34,197,94,.15)', color: '#86efac', boxShadow: '0 0 12px rgba(34,197,94,.3)' };
                } else if (isAbove || isLeft) {
                  cellStyle = { borderColor: '#f59e0b88', background: 'rgba(245,158,11,.1)', color: '#fcd34d' };
                } else if (isResult) {
                  cellStyle = { borderColor: '#22c55e88', background: 'rgba(34,197,94,.12)', color: '#86efac', fontFamily: 'var(--disp)' };
                } else if (isBase) {
                  cellStyle = { background: 'rgba(255,255,255,.03)', color: 'rgba(255,255,255,.3)', borderColor: 'rgba(255,255,255,.07)' };
                } else if (!isEmpty) {
                  extraClass = ' viz-dp-cell--filled';
                } else {
                  extraClass = ' viz-dp-cell--empty';
                }

                return (
                  <div
                    key={j}
                    className={`viz-dp-cell${extraClass}`}
                    style={{ width: CELL, height: CELL, fontSize: '1rem', ...cellStyle }}
                  >
                    {isEmpty ? '' : val}
                  </div>
                );
              })}
            </div>
          ))}

          {/* Source indicator */}
          {hasActive && (
            <div style={{ marginTop: '.3rem', fontFamily: 'var(--mono)', fontSize: '.68rem', display: 'flex', alignItems: 'center', gap: '.4rem' }}>
              <span style={{ color: '#f59e0b', fontSize: '.85rem' }}>↑</span>
              <span style={{ color: '#fcd34d' }}>dp[{s.ai - 1}][{s.aj}]={FULL[s.ai - 1][s.aj]}</span>
              <span style={{ color: 'rgba(255,255,255,.38)' }}>+</span>
              <span style={{ color: '#f59e0b', fontSize: '.85rem' }}>←</span>
              <span style={{ color: '#fcd34d' }}>dp[{s.ai}][{s.aj - 1}]={FULL[s.ai][s.aj - 1]}</span>
              <span style={{ color: 'rgba(255,255,255,.38)' }}>=</span>
              <span style={{ color: '#86efac', fontWeight: 700 }}>dp[{s.ai}][{s.aj}]={FULL[s.ai][s.aj]}</span>
            </div>
          )}

          {/* Done banner */}
          {isDone && (
            <div style={{ marginTop: '.5rem', padding: '.4rem .75rem', background: 'rgba(34,197,94,.05)', border: '1px solid rgba(34,197,94,.22)', fontFamily: 'var(--mono)', fontSize: '.7rem', color: 'rgba(255,255,255,.6)' }}>
              uniquePaths(<span style={{ color: '#fcd34d' }}>3</span>, <span style={{ color: '#fcd34d' }}>3</span>) ={' '}
              <span style={{ color: '#22c55e', fontWeight: 700, fontFamily: 'var(--disp)', fontSize: '1.15rem' }}>6</span>
              <span style={{ color: 'rgba(255,255,255,.3)', marginLeft: '.6rem' }}>← 6 unique paths from (0,0) to (2,2)</span>
            </div>
          )}
        </>
      );
    }}
  </VisualizerShell>
);

export const PROBLEM_ID = 'DSA_62_UNIQUE_PATHS';
export default UniquePaths;
