import React from 'react';
import { VisualizerShell, VizStep } from './VisualizerShell';

// nums = [3, 1, 2, 4]  →  dp = [1, 1, 2, 3]  →  LIS = 3  ([1, 2, 4])
const NUMS = [3, 1, 2, 4];

type LisStep = VizStep & {
  dp: (number | null)[];
  activeI: number;
  activeJ: number;
  canExtend?: boolean;
};

const STEPS: LisStep[] = [
  {
    dp: [1, 1, 1, 1], activeI: -1, activeJ: -1,
    eq: 'dp = [1, 1, 1, 1]',
    desc: 'Init: every element is a length-1 subsequence by itself. dp[i] = 1 for all i.',
    codeLines: [1, 2], vars: [{ n: 'nums', v: '[3,1,2,4]' }],
    op: 'write', phase: 'Init',
  },
  {
    dp: [1, 1, 1, 1], activeI: 1, activeJ: 0, canExtend: false,
    eq: 'i=1: nums[0]=3 < nums[1]=1? No — skip',
    desc: '3 ≥ 1: element at j=0 is not smaller than nums[1]. Cannot extend any LIS.',
    codeLines: [3, 4, 5], vars: [{ n: 'i', v: '1' }, { n: 'j', v: '0' }, { n: 'dp[1]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    dp: [1, 1, 1, 1], activeI: 2, activeJ: 0, canExtend: false,
    eq: 'i=2: nums[0]=3 < nums[2]=2? No — skip',
    desc: '3 ≥ 2: cannot extend from index 0. Move to next j.',
    codeLines: [3, 4, 5], vars: [{ n: 'i', v: '2' }, { n: 'j', v: '0' }, { n: 'dp[2]', v: '1' }],
    op: 'compare', phase: 'Fill',
  },
  {
    dp: [1, 1, 2, 1], activeI: 2, activeJ: 1, canExtend: true,
    eq: 'i=2: nums[1]=1 < nums[2]=2 → dp[2]=max(1, dp[1]+1)=2',
    desc: '1 < 2: extend! LIS [1, 2]. dp[2] = max(1, 1+1) = 2.',
    codeLines: [3, 4, 5, 6], vars: [{ n: 'i', v: '2' }, { n: 'j', v: '1' }, { n: 'dp[2]', v: '2' }],
    op: 'write', phase: 'Fill',
  },
  {
    dp: [1, 1, 2, 2], activeI: 3, activeJ: 0, canExtend: true,
    eq: 'i=3: nums[0]=3 < nums[3]=4 → dp[3]=max(1, dp[0]+1)=2',
    desc: '3 < 4: extend! LIS [3, 4]. dp[3] = max(1, 1+1) = 2.',
    codeLines: [3, 4, 5, 6], vars: [{ n: 'i', v: '3' }, { n: 'j', v: '0' }, { n: 'dp[3]', v: '2' }],
    op: 'write', phase: 'Fill',
  },
  {
    dp: [1, 1, 2, 2], activeI: 3, activeJ: 1, canExtend: true,
    eq: 'i=3: nums[1]=1 < nums[3]=4 → dp[3]=max(2, dp[1]+1)=2 (no improvement)',
    desc: '1 < 4: can extend, but dp[1]+1=2 ties dp[3]=2. No improvement; keep current best.',
    codeLines: [3, 4, 5, 6], vars: [{ n: 'i', v: '3' }, { n: 'j', v: '1' }, { n: 'dp[3]', v: '2' }],
    op: 'compare', phase: 'Fill',
  },
  {
    dp: [1, 1, 2, 3], activeI: 3, activeJ: 2, canExtend: true,
    eq: 'i=3: nums[2]=2 < nums[3]=4 → dp[3]=max(2, dp[2]+1)=3',
    desc: '2 < 4: extend! dp[2]=2, so dp[3]=2+1=3. LIS [1, 2, 4] has length 3.',
    codeLines: [3, 4, 5, 6], vars: [{ n: 'i', v: '3' }, { n: 'j', v: '2' }, { n: 'dp[3]', v: '3' }],
    op: 'write', phase: 'Fill',
  },
  {
    dp: [1, 1, 2, 3], activeI: -2, activeJ: -1,
    eq: 'return max(dp) = max([1,1,2,3]) = 3',
    desc: 'LIS length = 3. The longest increasing subsequence is [1, 2, 4].',
    codeLines: [7], vars: [{ n: 'result', v: '3' }],
    op: 'found', phase: 'Result', done: true,
  },
];

const CODE = [
  { html: '<span class="cg-kw">def</span> <span class="cg-fn">lengthOfLIS</span><span class="cg-op">(</span>nums<span class="cg-op">):</span>' },
  { html: '    n <span class="cg-op">=</span> <span class="cg-bi">len</span><span class="cg-op">(</span>nums<span class="cg-op">)</span>' },
  { html: '    dp <span class="cg-op">=</span> <span class="cg-op">[</span><span class="cg-num">1</span><span class="cg-op">] *</span> n' },
  { html: '    <span class="cg-kw">for</span> i <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span><span class="cg-num">1</span><span class="cg-op">,</span> n<span class="cg-op">):</span>' },
  { html: '        <span class="cg-kw">for</span> j <span class="cg-kw">in</span> <span class="cg-bi">range</span><span class="cg-op">(</span>i<span class="cg-op">):</span>' },
  { html: '            <span class="cg-kw">if</span> nums<span class="cg-op">[</span>j<span class="cg-op">] &lt;</span> nums<span class="cg-op">[</span>i<span class="cg-op">]:</span>' },
  { html: '                dp<span class="cg-op">[</span>i<span class="cg-op">] =</span> <span class="cg-bi">max</span><span class="cg-op">(</span>dp<span class="cg-op">[</span>i<span class="cg-op">],</span> dp<span class="cg-op">[</span>j<span class="cg-op">] +</span> <span class="cg-num">1</span><span class="cg-op">)</span>' },
  { html: '    <span class="cg-kw">return</span> <span class="cg-bi">max</span><span class="cg-op">(</span>dp<span class="cg-op">)</span>' },
];

interface Props { accColor: string }

export const LIS: React.FC<Props> = ({ accColor }) => (
  <VisualizerShell steps={STEPS} codeLines={CODE} filename="lis.py" doneResult="3" accColor={accColor}>
    {(step) => {
      const s = step as LisStep;
      const isDone = s.done === true;

      return (
        <>
          {/* Index labels row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '.35rem', marginBottom: '.2rem' }}>
            <span className="viz-row-label-space" />
            {NUMS.map((_, k) => (
              <span key={k} className="viz-dp-idx">[{k}]</span>
            ))}
          </div>

          {/* nums array */}
          <div className="viz-dp-row" style={{ marginBottom: '.35rem' }}>
            <span className="viz-row-label">nums</span>
            {NUMS.map((val, k) => {
              const isI = k === s.activeI;
              const isJ = k === s.activeJ;
              let cellStyle: React.CSSProperties = {};
              if (isI) {
                cellStyle = { borderColor: '#818cf8', background: 'rgba(129,140,248,.18)', color: '#c7d2fe', boxShadow: '0 0 8px rgba(129,140,248,.3)', fontWeight: 700 };
              } else if (isJ) {
                cellStyle = { borderColor: '#f59e0b88', background: 'rgba(245,158,11,.12)', color: '#fcd34d', fontWeight: 700 };
              }
              return (
                <div key={k} className="viz-dp-cell" style={cellStyle}>
                  {val}
                </div>
              );
            })}
          </div>

          {/* dp array */}
          <div className="viz-dp-row" style={{ marginBottom: '.6rem' }}>
            <span className="viz-row-label">dp</span>
            {s.dp.map((val, k) => {
              const isI = k === s.activeI;
              const isJ = k === s.activeJ && s.canExtend !== undefined;
              const isResult = isDone && val === 3;
              let cellStyle: React.CSSProperties = {};
              let extraClass = '';

              if (isI && s.canExtend === true) {
                cellStyle = { borderColor: '#22c55e', background: 'rgba(34,197,94,.15)', color: '#86efac', boxShadow: '0 0 10px rgba(34,197,94,.25)' };
              } else if (isI && s.canExtend === false) {
                cellStyle = { borderColor: 'rgba(255,255,255,.22)', background: 'rgba(255,255,255,.06)', color: 'rgba(255,255,255,.55)' };
              } else if (isI) {
                extraClass = ' viz-dp-cell--active';
              } else if (isJ) {
                cellStyle = { borderColor: '#f59e0b88', background: 'rgba(245,158,11,.1)', color: '#fcd34d' };
              } else if (isResult) {
                cellStyle = { borderColor: '#22c55e88', background: 'rgba(34,197,94,.12)', color: '#86efac', fontFamily: 'var(--disp)' };
              } else if (val !== null) {
                extraClass = ' viz-dp-cell--filled';
              }

              return (
                <div key={k} className={`viz-dp-cell${extraClass}`} style={cellStyle}>
                  {val === null ? '?' : val}
                </div>
              );
            })}
          </div>

          {/* Comparison badge */}
          {s.activeI >= 0 && s.activeJ >= 0 && s.canExtend !== undefined && (
            <div style={{ fontFamily: 'var(--mono)', fontSize: '.68rem', display: 'flex', alignItems: 'center', gap: '.4rem', marginBottom: '.3rem' }}>
              {s.canExtend ? (
                <>
                  <span style={{ color: '#22c55e', fontSize: '.85rem' }}>↑</span>
                  <span style={{ color: 'rgba(255,255,255,.35)' }}>extend:</span>
                  <span style={{ color: '#fcd34d' }}>nums[{s.activeJ}]={NUMS[s.activeJ]}</span>
                  <span style={{ color: 'rgba(255,255,255,.35)' }}>{'<'}</span>
                  <span style={{ color: '#c7d2fe' }}>nums[{s.activeI}]={NUMS[s.activeI]}</span>
                  <span style={{ color: 'rgba(255,255,255,.35)' }}>→</span>
                  <span style={{ color: '#86efac', fontWeight: 700 }}>dp[{s.activeI}]={s.dp[s.activeI]}</span>
                </>
              ) : (
                <>
                  <span style={{ color: '#ef4444', fontSize: '.85rem' }}>✗</span>
                  <span style={{ color: 'rgba(255,255,255,.35)' }}>skip:</span>
                  <span style={{ color: '#fcd34d' }}>nums[{s.activeJ}]={NUMS[s.activeJ]}</span>
                  <span style={{ color: 'rgba(255,255,255,.35)' }}>≥</span>
                  <span style={{ color: '#c7d2fe' }}>nums[{s.activeI}]={NUMS[s.activeI]}</span>
                </>
              )}
            </div>
          )}

          {/* Done banner */}
          {isDone && (
            <div style={{ marginTop: '.35rem', padding: '.4rem .75rem', background: 'rgba(34,197,94,.05)', border: '1px solid rgba(34,197,94,.22)', fontFamily: 'var(--mono)', fontSize: '.7rem', color: 'rgba(255,255,255,.6)' }}>
              LIS(<span style={{ color: '#fcd34d' }}>[3,1,2,4]</span>) ={' '}
              <span style={{ color: '#22c55e', fontWeight: 700, fontFamily: 'var(--disp)', fontSize: '1.15rem' }}>3</span>
              <span style={{ color: 'rgba(255,255,255,.3)', marginLeft: '.6rem' }}>← subsequence [1, 2, 4]</span>
            </div>
          )}
        </>
      );
    }}
  </VisualizerShell>
);

export const PROBLEM_ID = 'DSA_300_LIS';
export default LIS;
