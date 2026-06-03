import React from 'react';
import { VisualizerShell, VizStep } from './VisualizerShell';

// text1 = "abcd", text2 = "acd"  →  LCS = "acd" (length 3)
const TEXT1 = 'abcd';
const TEXT2 = 'acd';
const ROWS = ['', ...TEXT1.split('')]; // ['', 'a', 'b', 'c', 'd']
const COLS = ['', ...TEXT2.split('')]; // ['', 'a', 'c', 'd']

// Final DP table (5 × 4):
//      ""  a   c   d
// ""    0  0   0   0
// a     0  1   1   1
// b     0  1   1   1
// c     0  1   2   2
// d     0  1   2   3
const FULL: number[][] = [
  [0, 0, 0, 0],
  [0, 1, 1, 1],
  [0, 1, 1, 1],
  [0, 1, 2, 2],
  [0, 1, 2, 3],
];

type Grid = (number | null)[][];

// Return grid snapshot with cells filled up to row-major position (ti, tj).
// Border (i=0 or j=0) is always visible. Inner cells beyond (ti,tj) are null.
const mkGrid = (ti: number, tj: number): Grid =>
  FULL.map((row, i) =>
    row.map((val, j) => {
      if (i === 0 || j === 0) return val;
      if (ti < 0) return null;
      if (i < ti || (i === ti && j <= tj)) return val;
      return null;
    })
  );

type LcsStep = VizStep & {
  grid: Grid;
  ai: number;
  aj: number;
  isMatch?: boolean;
};

const STEPS: LcsStep[] = [
  {
    ai: -1, aj: -1,
    grid: mkGrid(-1, -1),
    eq: 'dp[0][*] = dp[*][0] = 0',
    desc: 'Base case: LCS of anything with an empty string = 0. Row 0 and column 0 are all zeros.',
    codeLines: [0, 1, 2], vars: [{ n: 'text1', v: '"abcd"' }, { n: 'text2', v: '"acd"' }],
    op: 'write', phase: 'Init',
  },
  {
    ai: 1, aj: 1, isMatch: true,
    grid: mkGrid(1, 1),
    eq: "dp[1][1]: 'a'=='a' → dp[0][0]+1 = 1",
    desc: '"a"=="a": characters match! Extend the diagonal: dp[1][1] = dp[0][0]+1 = 1.',
    codeLines: [3, 4, 5, 6], vars: [{ n: 'i', v: '1' }, { n: 'j', v: '1' }, { n: 'dp[1][1]', v: '1' }],
    op: 'write', phase: 'Fill',
  },
  {
    ai: 1, aj: 2, isMatch: false,
    grid: mkGrid(1, 2),
    eq: "dp[1][2]: 'a'≠'c' → max(dp[0][2]=0, dp[1][1]=1) = 1",
    desc: '"a"≠"c": no match. Inherit best: max(up=0, left=1) = 1.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '1' }, { n: 'j', v: '2' }, { n: 'dp[1][2]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 1, aj: 3, isMatch: false,
    grid: mkGrid(1, 3),
    eq: "dp[1][3]: 'a'≠'d' → max(dp[0][3]=0, dp[1][2]=1) = 1",
    desc: '"a"≠"d": no match. Inherit best: max(up=0, left=1) = 1.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '1' }, { n: 'j', v: '3' }, { n: 'dp[1][3]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 2, aj: 1, isMatch: false,
    grid: mkGrid(2, 1),
    eq: "dp[2][1]: 'b'≠'a' → max(dp[1][1]=1, dp[2][0]=0) = 1",
    desc: '"b"≠"a": no match. Inherit best: max(up=1, left=0) = 1.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '2' }, { n: 'j', v: '1' }, { n: 'dp[2][1]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 2, aj: 2, isMatch: false,
    grid: mkGrid(2, 2),
    eq: "dp[2][2]: 'b'≠'c' → max(dp[1][2]=1, dp[2][1]=1) = 1",
    desc: '"b"≠"c": no match. Inherit best: max(up=1, left=1) = 1.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '2' }, { n: 'j', v: '2' }, { n: 'dp[2][2]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 2, aj: 3, isMatch: false,
    grid: mkGrid(2, 3),
    eq: "dp[2][3]: 'b'≠'d' → max(dp[1][3]=1, dp[2][2]=1) = 1",
    desc: '"b"≠"d": no match. Inherit best: max(up=1, left=1) = 1.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '2' }, { n: 'j', v: '3' }, { n: 'dp[2][3]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 3, aj: 1, isMatch: false,
    grid: mkGrid(3, 1),
    eq: "dp[3][1]: 'c'≠'a' → max(dp[2][1]=1, dp[3][0]=0) = 1",
    desc: '"c"≠"a": no match. Inherit best: max(up=1, left=0) = 1.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '3' }, { n: 'j', v: '1' }, { n: 'dp[3][1]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 3, aj: 2, isMatch: true,
    grid: mkGrid(3, 2),
    eq: "dp[3][2]: 'c'=='c' → dp[2][1]+1 = 2",
    desc: '"c"=="c": match! Extend the diagonal: dp[3][2] = dp[2][1]+1 = 1+1 = 2.',
    codeLines: [3, 4, 5, 6], vars: [{ n: 'i', v: '3' }, { n: 'j', v: '2' }, { n: 'dp[3][2]', v: '2' }],
    op: 'write', phase: 'Fill',
  },
  {
    ai: 3, aj: 3, isMatch: false,
    grid: mkGrid(3, 3),
    eq: "dp[3][3]: 'c'≠'d' → max(dp[2][3]=1, dp[3][2]=2) = 2",
    desc: '"c"≠"d": no match. Inherit best: max(up=1, left=2) = 2.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '3' }, { n: 'j', v: '3' }, { n: 'dp[3][3]', v: '2' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 4, aj: 1, isMatch: false,
    grid: mkGrid(4, 1),
    eq: "dp[4][1]: 'd'≠'a' → max(dp[3][1]=1, dp[4][0]=0) = 1",
    desc: '"d"≠"a": no match. Inherit best: max(up=1, left=0) = 1.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '4' }, { n: 'j', v: '1' }, { n: 'dp[4][1]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 4, aj: 2, isMatch: false,
    grid: mkGrid(4, 2),
    eq: "dp[4][2]: 'd'≠'c' → max(dp[3][2]=2, dp[4][1]=1) = 2",
    desc: '"d"≠"c": no match. Inherit best: max(up=2, left=1) = 2.',
    codeLines: [3, 4, 7, 8], vars: [{ n: 'i', v: '4' }, { n: 'j', v: '2' }, { n: 'dp[4][2]', v: '2' }],
    op: 'compare', phase: 'Fill',
  },
  {
    ai: 4, aj: 3, isMatch: true,
    grid: mkGrid(4, 3),
    eq: "dp[4][3]: 'd'=='d' → dp[3][2]+1 = 3",
    desc: '"d"=="d": match! Extend the diagonal: dp[4][3] = dp[3][2]+1 = 2+1 = 3.',
    codeLines: [3, 4, 5, 6], vars: [{ n: 'i', v: '4' }, { n: 'j', v: '3' }, { n: 'dp[4][3]', v: '3' }],
    op: 'write', phase: 'Fill',
  },
  {
    ai: -2, aj: -2,
    grid: mkGrid(4, 3),
    eq: 'return dp[4][3] = 3',
    desc: 'LCS length = 3. The common subsequence is "acd" (positions 0, 2, 3 in "abcd").',
    codeLines: [9], vars: [{ n: 'result', v: '3' }],
    op: 'found', phase: 'Result', done: true,
  },
];

const CODE = [
  { html: '<span class="cg-kw">def</span> <span class="cg-fn">longestCommonSubsequence</span><span class="cg-op">(</span>text1<span class="cg-op">,</span> text2<span class="cg-op">):</span>' },
  { html: '    m<span class="cg-op">,</span> n <span class="cg-op">=</span> <span class="cg-bi">len</span><span class="cg-op">(</span>text1<span class="cg-op">),</span> <span class="cg-bi">len</span><span class="cg-op">(</span>text2<span class="cg-op">)</span>' },
  { html: '    dp <span class="cg-op">=</span> <span class="cg-op">[[</span><span class="cg-num">0</span><span class="cg-op">] * (</span>n<span class="cg-op">+</span><span class="cg-num">1</span><span class="cg-op">)</span> <span class="cg-kw">for</span> _ <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span>m<span class="cg-op">+</span><span class="cg-num">1</span><span class="cg-op">)]</span>' },
  { html: '    <span class="cg-kw">for</span> i <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span><span class="cg-num">1</span><span class="cg-op">,</span> m<span class="cg-op">+</span><span class="cg-num">1</span><span class="cg-op">):</span>' },
  { html: '        <span class="cg-kw">for</span> j <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span><span class="cg-num">1</span><span class="cg-op">,</span> n<span class="cg-op">+</span><span class="cg-num">1</span><span class="cg-op">):</span>' },
  { html: '            <span class="cg-kw">if</span> text1<span class="cg-op">[</span>i<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">] ==</span> text2<span class="cg-op">[</span>j<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">]:</span>' },
  { html: '                dp<span class="cg-op">[</span>i<span class="cg-op">][</span>j<span class="cg-op">] =</span> dp<span class="cg-op">[</span>i<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">][</span>j<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">] +</span> <span class="cg-num">1</span>' },
  { html: '            <span class="cg-kw">else</span><span class="cg-op">:</span>' },
  { html: '                dp<span class="cg-op">[</span>i<span class="cg-op">][</span>j<span class="cg-op">] =</span> <span class="cg-bi">max</span><span class="cg-op">(</span>dp<span class="cg-op">[</span>i<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">][</span>j<span class="cg-op">],</span> dp<span class="cg-op">[</span>i<span class="cg-op">][</span>j<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">])</span>' },
  { html: '    <span class="cg-kw">return</span> dp<span class="cg-op">[</span>m<span class="cg-op">][</span>n<span class="cg-op">]</span>' },
];

const CELL = 34; // px — compact enough for a 5×4 grid
const GAP = 5;

interface Props { accColor: string }

export const LCS: React.FC<Props> = ({ accColor }) => (
  <VisualizerShell steps={STEPS} codeLines={CODE} filename="lcs.py" doneResult="3" accColor={accColor}>
    {(step) => {
      const s = step as LcsStep;
      const isDone = s.done === true;
      return (
        <>
          {/* String labels */}
          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '.6rem' }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '.68rem', color: 'rgba(255,255,255,.45)' }}>
              <span style={{ color: 'rgba(255,255,255,.28)', letterSpacing: '.1em' }}>TEXT1 </span>
              {TEXT1.split('').map((c, k) => (
                <span key={k} style={{ color: s.ai > 0 && TEXT1[s.ai - 1] === c && k === s.ai - 1 ? '#f59e0b' : 'rgba(255,255,255,.75)', fontFamily: 'var(--disp)', fontSize: '1rem' }}>{c}</span>
              ))}
            </div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '.68rem', color: 'rgba(255,255,255,.45)' }}>
              <span style={{ color: 'rgba(255,255,255,.28)', letterSpacing: '.1em' }}>TEXT2 </span>
              {TEXT2.split('').map((c, k) => (
                <span key={k} style={{ color: s.aj > 0 && TEXT2[s.aj - 1] === c && k === s.aj - 1 ? '#f59e0b' : 'rgba(255,255,255,.75)', fontFamily: 'var(--disp)', fontSize: '1rem' }}>{c}</span>
              ))}
            </div>
          </div>

          {/* Column headers */}
          <div style={{ display: 'flex', alignItems: 'center', gap: GAP, marginBottom: GAP, paddingLeft: 38 }}>
            {COLS.map((c, j) => (
              <div key={j} style={{
                width: CELL, textAlign: 'center',
                fontFamily: 'var(--disp)', fontSize: '.85rem',
                color: j === s.aj ? '#f59e0b' : j === 0 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.55)',
                transition: 'color .2s',
              }}>
                {c === '' ? '∅' : c}
              </div>
            ))}
          </div>

          {/* Grid rows */}
          {ROWS.map((rowChar, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: GAP, marginBottom: GAP }}>
              {/* Row label */}
              <div style={{
                width: 32, textAlign: 'right',
                fontFamily: 'var(--disp)', fontSize: '.85rem',
                color: i === s.ai ? '#f59e0b' : i === 0 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.55)',
                transition: 'color .2s', flexShrink: 0,
              }}>
                {rowChar === '' ? '∅' : rowChar}
              </div>
              {/* Cells */}
              {(s.grid[i] ?? []).map((val, j) => {
                const isActive = i === s.ai && j === s.aj;
                const isEmpty = val === null;
                const isBase = i === 0 || j === 0;
                const isMatchActive = isActive && s.isMatch === true;
                const isNoMatchActive = isActive && s.isMatch === false;
                const isResult = isDone && i === 4 && j === 3;

                let cellStyle: React.CSSProperties = {};
                let extraClass = '';

                if (isMatchActive) {
                  cellStyle = { borderColor: '#22c55e', background: 'rgba(34,197,94,.15)', color: '#22c55e', boxShadow: '0 0 12px rgba(34,197,94,.3)' };
                } else if (isNoMatchActive) {
                  cellStyle = { borderColor: '#f59e0b88', background: 'rgba(245,158,11,.1)', color: '#f59e0b' };
                } else if (isActive) {
                  extraClass = ' viz-dp-cell--active';
                } else if (isResult) {
                  cellStyle = { borderColor: '#22c55e88', background: 'rgba(34,197,94,.12)', color: '#22c55e', fontFamily: 'var(--disp)' };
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

          {/* Match / no-match indicator */}
          {s.ai > 0 && s.isMatch !== undefined && (
            <div style={{ marginTop: '.3rem', fontFamily: 'var(--mono)', fontSize: '.68rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
              {s.isMatch ? (
                <>
                  <span style={{ color: '#22c55e', fontSize: '.9rem' }}>↖</span>
                  <span style={{ color: 'rgba(255,255,255,.38)' }}>match — extend diagonal</span>
                  <span style={{ color: '#22c55e', fontWeight: 700 }}>dp[{s.ai - 1}][{s.aj - 1}]+1 = {FULL[s.ai][s.aj]}</span>
                </>
              ) : (
                <>
                  <span style={{ color: '#f59e0b', fontSize: '.9rem' }}>↑←</span>
                  <span style={{ color: 'rgba(255,255,255,.38)' }}>no match — inherit best</span>
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                    max({FULL[s.ai - 1][s.aj]}, {FULL[s.ai][s.aj - 1]}) = {FULL[s.ai][s.aj]}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Done banner */}
          {isDone && (
            <div style={{ marginTop: '.5rem', padding: '.4rem .75rem', background: 'rgba(34,197,94,.05)', border: '1px solid rgba(34,197,94,.22)', fontFamily: 'var(--mono)', fontSize: '.7rem', color: 'rgba(255,255,255,.6)' }}>
              LCS(<span style={{ color: '#f59e0b' }}>"abcd"</span>, <span style={{ color: '#f59e0b' }}>"acd"</span>) ={' '}
              <span style={{ color: '#22c55e', fontWeight: 700, fontFamily: 'var(--disp)', fontSize: '1.15rem' }}>3</span>
              <span style={{ color: 'rgba(255,255,255,.3)', marginLeft: '.6rem' }}>← common subsequence "acd"</span>
            </div>
          )}
        </>
      );
    }}
  </VisualizerShell>
);

export const PROBLEM_ID = 'DSA_1143_LCS';
export default LCS;
