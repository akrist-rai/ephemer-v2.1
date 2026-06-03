import React from 'react';
import { VisualizerShell, VizStep } from './VisualizerShell';

// grid = [["1","1","0"],
//         ["0","1","0"],
//         ["0","0","1"]]
// → 2 islands

const GRID_INIT = [['1', '1', '0'], ['0', '1', '0'], ['0', '0', '1']];

type NiStep = VizStep & {
  visited: [number, number][];
  queue: [number, number][];
  count: number;
  activeCell?: [number, number];
};

const STEPS: NiStep[] = [
  { visited: [], queue: [], count: 0, eq: 'count = 0   scan grid',                                  desc: 'Scan each cell. When we find unvisited "1", BFS-flood the entire island.', codeLines: [0, 1], vars: [{ n: 'count', v: '0' }],                           op: 'read',    phase: 'Scan' },
  { visited: [], queue: [], count: 0, activeCell: [0, 0], eq: 'grid[0][0]="1" → count=1, BFS',      desc: 'Found first land cell. Increment count to 1. Queue up (0,0) to flood.',    codeLines: [2, 3, 4], vars: [{ n: 'count', v: '1' }, { n: 'queue', v: '[(0,0)]' }], op: 'found',   phase: 'Scan' },
  { visited: [[0, 0], [0, 1], [1, 1]], queue: [], count: 1, eq: 'BFS floods (0,0)→(0,1)→(1,1)',     desc: 'BFS from (0,0): neighbours (0,1) and (1,1) are also "1". All marked visited.', codeLines: [5, 6, 7], vars: [{ n: 'count', v: '1' }, { n: 'flooded', v: '3 cells' }], op: 'write', phase: 'BFS' },
  { visited: [[0, 0], [0, 1], [1, 1]], queue: [], count: 1, activeCell: [2, 2], eq: 'grid[2][2]="1" → count=2, BFS', desc: 'Continue scanning. Find (2,2) — a new unvisited "1". Increment count to 2.', codeLines: [2, 3, 4], vars: [{ n: 'count', v: '2' }, { n: 'queue', v: '[(2,2)]' }], op: 'found', phase: 'Scan' },
  { visited: [[0, 0], [0, 1], [1, 1], [2, 2]], queue: [], count: 2, eq: 'BFS floods (2,2) — island 2', desc: '(2,2) has no "1" neighbours. Island 2 is just one cell.',                   codeLines: [5, 6, 7], vars: [{ n: 'count', v: '2' }, { n: 'flooded', v: '1 cell' }],  op: 'write', phase: 'BFS' },
  { visited: [[0, 0], [0, 1], [1, 1], [2, 2]], queue: [], count: 2, eq: 'return 2',                  desc: 'Grid fully scanned. 2 islands found.',                                      codeLines: [8], vars: [{ n: 'result', v: '2' }], op: 'found', phase: 'Result', done: true },
];

const CODE = [
  { html: '<span class="cg-kw">def</span> <span class="cg-fn">numIslands</span><span class="cg-op">(</span>grid<span class="cg-op">):</span>' },
  { html: '    count <span class="cg-op">=</span> <span class="cg-num">0</span>' },
  { html: '    <span class="cg-kw">for</span> r<span class="cg-op">,</span>c <span class="cg-kw">in</span> all_cells<span class="cg-op">:</span>' },
  { html: '        <span class="cg-kw">if</span> grid<span class="cg-op">[</span>r<span class="cg-op">][</span>c<span class="cg-op">] ==</span> <span class="cg-str">"1"</span><span class="cg-op">:</span>' },
  { html: '            count <span class="cg-op">+=</span> <span class="cg-num">1</span>' },
  { html: '            queue <span class="cg-op">= [(</span>r<span class="cg-op">,</span>c<span class="cg-op">)]</span>' },
  { html: '            <span class="cg-kw">while</span> queue<span class="cg-op">:</span>' },
  { html: '                flood neighbours<span class="cg-op">,</span> mark visited' },
  { html: '    <span class="cg-kw">return</span> count' },
];

interface Props { accColor: string }

export const NumIslands: React.FC<Props> = ({ accColor }) => (
  <VisualizerShell steps={STEPS} codeLines={CODE} filename="num_islands.py" doneResult="2" accColor={accColor}>
    {(step) => {
      const s = step as NiStep;
      const isVisited = (r: number, c: number) => s.visited.some(([vr, vc]) => vr === r && vc === c);
      const isActive  = (r: number, c: number) => s.activeCell?.[0] === r && s.activeCell?.[1] === c;

      return (
        <>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div>
              <span className="viz-section-lbl">GRID (1=land, 0=water)</span>
              <div style={{ display: 'inline-flex', flexDirection: 'column', gap: '5px' }}>
                {GRID_INIT.map((row, r) => (
                  <div key={r} style={{ display: 'flex', gap: '5px' }}>
                    {row.map((cell, c) => {
                      const land    = cell === '1';
                      const visited = isVisited(r, c);
                      const active  = isActive(r, c);
                      const bg     = active ? 'rgba(245,158,11,.5)' : visited && land ? 'rgba(34,197,94,.35)' : land ? 'rgba(37,99,235,.3)' : 'rgba(255,255,255,.04)';
                      const border = active ? '#f59e0b' : visited && land ? '#22c55e' : land ? '#2563eb55' : 'rgba(255,255,255,.08)';
                      const color  = active ? '#f59e0b' : visited && land ? '#22c55e' : land ? '#7dd3fc' : 'rgba(255,255,255,.2)';
                      return (
                        <div key={c} style={{ width: '64px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '6px', background: bg, border: `2px solid ${border}`, fontFamily: 'var(--disp)', fontSize: '1.8rem', color, transition: 'all .32s' }}>
                          {cell}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Legend + counter */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.45rem', paddingTop: '.2rem' }}>
              <span className="viz-section-lbl" style={{ marginBottom: '.1rem' }}>LEGEND</span>
              {[
                { bg: 'rgba(37,99,235,.12)', border: 'rgba(37,99,235,.3)', dot: '#7dd3fc', label: 'unvisited land' },
                { bg: 'rgba(245,158,11,.12)', border: 'rgba(245,158,11,.3)', dot: '#f59e0b', label: 'current scan' },
                { bg: 'rgba(34,197,94,.08)', border: 'rgba(34,197,94,.28)', dot: '#22c55e', label: 'flooded (visited)' },
              ].map(({ bg, border, dot, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '.4rem', padding: '.3rem .55rem', background: bg, border: `1px solid ${border}`, borderRadius: '3px', fontFamily: 'var(--mono)', fontSize: '.68rem' }}>
                  <span style={{ color: dot, fontSize: '.9rem' }}>■</span>
                  <span style={{ color: 'rgba(255,255,255,.42)' }}>{label}</span>
                </div>
              ))}
              <div style={{ marginTop: '.2rem', padding: '.5rem .7rem', background: 'rgba(34,197,94,.07)', border: '1px solid rgba(34,197,94,.25)', borderRadius: '3px', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '.64rem', color: 'rgba(255,255,255,.4)' }}>islands found</span>
                <span style={{ fontFamily: 'var(--disp)', fontSize: '1.8rem', color: '#22c55e', lineHeight: 1 }}>{s.count}</span>
              </div>
            </div>
          </div>
        </>
      );
    }}
  </VisualizerShell>
);

export const PROBLEM_ID = 'DSA_200_NUM_ISLANDS';
export default NumIslands;
