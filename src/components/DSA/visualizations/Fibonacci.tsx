import React, { useState, useMemo } from 'react';
import { VisualizerShell, VizStep } from './VisualizerShell';

// Heavy inspiration from VisuAlgo DP / Recursion tree
// We simulate Top-Down DP with Memoization to show Tree and DAG.

const N = 5;

type TreeNode = {
  id: string;
  n: number;
  x: number;
  y: number;
  dagX: number;
  dagY: number;
  isRepeated: boolean;
};

type TreeEdge = {
  id: string;
  from: string;
  to: string;
  dagFrom: string;
  dagTo: string;
};

type FibStep = VizStep & {
  activeNodeId?: string;
  computedNodes?: string[];
  memoizedNodes?: string[];
  nodeVals?: Record<string, number>;
  activeEdges?: string[];
};

function generateFibVisualization(N: number) {
  const nodes: TreeNode[] = [];
  const edges: TreeEdge[] = [];
  const steps: FibStep[] = [];
  
  const memo = new Set<number>();
  
  let computedNodes: string[] = [];
  let memoizedNodes: string[] = [];
  let nodeVals: Record<string, number> = {};
  let activeEdges: string[] = [];

  function fibHelper(n: number): number {
    if (n <= 1) return n;
    return fibHelper(n - 1) + fibHelper(n - 2);
  }

  function dfs(n: number, id: string, depth: number, x: number, delta: number): number {
    const isRepeated = memo.has(n);
    const dagX = 50 + (n - N/2) * 14;
    const dagY = (N - n) * 60;
    
    nodes.push({ id, n, x, y: depth * 60, dagX, dagY, isRepeated });

    steps.push({
      eq: `fib(${n})`,
      desc: isRepeated ? `Memo hit! fib(${n}) is already computed.` : `Calling fib(${n})`,
      codeLines: isRepeated ? [1, 2] : [1],
      vars: [{ n: 'n', v: String(n) }],
      activeNodeId: id,
      computedNodes: [...computedNodes],
      memoizedNodes: [...memoizedNodes],
      nodeVals: { ...nodeVals },
      activeEdges: [...activeEdges]
    });

    if (isRepeated) {
      const val = fibHelper(n);
      memoizedNodes.push(id);
      nodeVals[id] = val;
      
      steps.push({
        eq: `return memo[${n}] = ${val}`,
        desc: `Return cached value for fib(${n}). No further branching!`,
        codeLines: [2],
        vars: [{ n: 'n', v: String(n) }],
        activeNodeId: id,
        computedNodes: [...computedNodes],
        memoizedNodes: [...memoizedNodes],
        nodeVals: { ...nodeVals },
        activeEdges: [...activeEdges]
      });
      return val;
    }

    if (n <= 1) {
      computedNodes.push(id);
      nodeVals[id] = n;
      memo.add(n);
      
      steps.push({
        eq: `return ${n}`,
        desc: `Base case reached: fib(${n}) = ${n}`,
        codeLines: [3, 4],
        vars: [{ n: 'n', v: String(n) }],
        activeNodeId: id,
        computedNodes: [...computedNodes],
        memoizedNodes: [...memoizedNodes],
        nodeVals: { ...nodeVals },
        activeEdges: [...activeEdges]
      });
      return n;
    }

    // Branch Left
    const leftId = id + '-L';
    const edgeLId = `${id}->${leftId}`;
    edges.push({ id: edgeLId, from: id, to: leftId, dagFrom: String(n), dagTo: String(n-1) });
    
    activeEdges.push(edgeLId);
    steps.push({
      eq: `fib(${n-1})`,
      desc: `Branch left to calculate fib(${n-1})`,
      codeLines: [5],
      vars: [{ n: 'n', v: String(n) }],
      activeNodeId: id,
      computedNodes: [...computedNodes],
      memoizedNodes: [...memoizedNodes],
      nodeVals: { ...nodeVals },
      activeEdges: [...activeEdges]
    });
    
    const leftVal = dfs(n - 1, leftId, depth + 1, x - delta, delta / 2);
    activeEdges = activeEdges.filter(e => e !== edgeLId); // remove from active

    // Branch Right
    const rightId = id + '-R';
    const edgeRId = `${id}->${rightId}`;
    edges.push({ id: edgeRId, from: id, to: rightId, dagFrom: String(n), dagTo: String(n-2) });
    
    activeEdges.push(edgeRId);
    steps.push({
      eq: `fib(${n-2})`,
      desc: `Branch right to calculate fib(${n-2})`,
      codeLines: [5],
      vars: [{ n: 'n', v: String(n) }],
      activeNodeId: id,
      computedNodes: [...computedNodes],
      memoizedNodes: [...memoizedNodes],
      nodeVals: { ...nodeVals },
      activeEdges: [...activeEdges]
    });
    
    const rightVal = dfs(n - 2, rightId, depth + 1, x + delta, delta / 2);
    activeEdges = activeEdges.filter(e => e !== edgeRId);

    const val = leftVal + rightVal;
    computedNodes.push(id);
    nodeVals[id] = val;
    memo.add(n);
    
    steps.push({
      eq: `memo[${n}] = ${leftVal} + ${rightVal} = ${val}`,
      desc: `Combine left and right branches for fib(${n}) and store in memo`,
      codeLines: [6, 7],
      vars: [{ n: 'n', v: String(n) }, { n: 'res', v: String(val) }],
      activeNodeId: id,
      computedNodes: [...computedNodes],
      memoizedNodes: [...memoizedNodes],
      nodeVals: { ...nodeVals },
      activeEdges: [...activeEdges]
    });
    
    return val;
  }

  dfs(N, 'root', 0, 50, 24);
  
  // Final done step
  steps.push({
    eq: `return ${nodeVals['root']}`,
    desc: `Computation finished! Final result for fib(${N}) is ${nodeVals['root']}.`,
    codeLines: [7],
    vars: [{ n: 'result', v: String(nodeVals['root']) }],
    activeNodeId: 'root',
    computedNodes: [...computedNodes],
    memoizedNodes: [...memoizedNodes],
    nodeVals: { ...nodeVals },
    activeEdges: [...activeEdges],
    done: true
  });

  return { nodes, edges, steps };
}

const CODE = [
  { html: '<span class="cg-kw">def</span> <span class="cg-fn">fib</span><span class="cg-op">(</span>n, memo<span class="cg-op">):</span>' },
  { html: '    <span class="cg-kw">if</span> n <span class="cg-kw">in</span> memo<span class="cg-op">:</span>' },
  { html: '        <span class="cg-kw">return</span> memo<span class="cg-op">[</span>n<span class="cg-op">]</span>' },
  { html: '    <span class="cg-kw">if</span> n <span class="cg-op">&lt;=</span> <span class="cg-num">1</span><span class="cg-op">:</span>' },
  { html: '        <span class="cg-kw">return</span> n' },
  { html: '    res <span class="cg-op">=</span> <span class="cg-fn">fib</span><span class="cg-op">(</span>n<span class="cg-op">-</span><span class="cg-num">1</span><span class="cg-op">) +</span> <span class="cg-fn">fib</span><span class="cg-op">(</span>n<span class="cg-op">-</span><span class="cg-num">2</span><span class="cg-op">)</span>' },
  { html: '    memo<span class="cg-op">[</span>n<span class="cg-op">] =</span> res' },
  { html: '    <span class="cg-kw">return</span> res' },
];

interface Props { accColor: string }

export const Fibonacci: React.FC<Props> = ({ accColor }) => {
  const { nodes, edges, steps } = useMemo(() => generateFibVisualization(N), []);
  const [viewMode, setViewMode] = useState<'tree' | 'dag'>('tree');

  return (
    <VisualizerShell steps={steps} codeLines={CODE} filename="fib_memo.py" doneResult="5" accColor={accColor}>
      {(step) => {
        const s = step as FibStep;
        
        // Find positions for lines
        const nodePos = (id: string) => {
          const nd = nodes.find(n => n.id === id);
          if (!nd) return { x: 50, y: 0 };
          return viewMode === 'tree' ? { x: nd.x, y: nd.y } : { x: nd.dagX, y: nd.dagY };
        };

        const isVisible = (id: string) => {
           if (s.activeNodeId === id) return true;
           if (s.computedNodes?.includes(id)) return true;
           if (s.memoizedNodes?.includes(id)) return true;
           const activeEdges = s.activeEdges || [];
           if (activeEdges.some(e => e.split('->')[1] === id)) return true;
           return false;
        };

        const activeEdges = s.activeEdges || [];

        return (
          <div className="dsa-fib-viz" style={{ position: 'relative', width: '100%', height: '360px', display: 'flex', flexDirection: 'column' }}>
            <style>{`
              .fib-toggle { position: absolute; top: 10px; right: 10px; z-index: 10; display: flex; gap: .5rem; background: rgba(0,0,0,.5); padding: .3rem; border-radius: .4rem; border: 1px solid rgba(255,255,255,.1); }
              .fib-t-btn { background: transparent; border: 1px solid transparent; color: #888; font-family: var(--mono); font-size: .6rem; cursor: pointer; padding: .2rem .5rem; border-radius: .2rem; transition: all .2s; }
              .fib-t-btn--active { background: ${accColor}22; color: ${accColor}; border-color: ${accColor}; }
              
              .fib-canvas { position: absolute; top: 40px; left: 0; right: 0; bottom: 0; }
              
              .fib-edge { stroke: rgba(255,255,255,.15); stroke-width: 2; fill: none; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
              .fib-edge--active { stroke: ${accColor}; stroke-width: 3; filter: drop-shadow(0 0 4px ${accColor}); }
              .fib-edge--computed { stroke: rgba(255,255,255,.4); }

              .fib-node { position: absolute; width: 38px; height: 38px; margin-left: -19px; margin-top: -19px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--mono); font-size: .8rem; font-weight: 700; transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); background: #1a1a1a; border: 2px solid rgba(255,255,255,.2); color: #fff; z-index: 5; opacity: 0; transform: scale(0.5); pointer-events: none; }
              .fib-node--visible { opacity: 1; transform: scale(1); }
              
              .fib-node--active { border-color: ${accColor}; box-shadow: 0 0 15px ${accColor}66, inset 0 0 10px ${accColor}44; background: #000; transform: scale(1.15); z-index: 10; }
              .fib-node--computed { border-color: #22c55e; color: #22c55e; background: rgba(34,197,94,.05); }
              .fib-node--memoized { border-color: #eab308; color: #eab308; background: rgba(234,179,8,.05); box-shadow: 0 0 10px rgba(234,179,8,.4); }
              
              .fib-val { position: absolute; bottom: -18px; font-size: .65rem; color: #fff; font-family: var(--mono); font-weight: 400; opacity: 0; transform: translateY(-5px); transition: all .3s; }
              .fib-node--computed .fib-val, .fib-node--memoized .fib-val { opacity: 1; transform: translateY(0); color: #22c55e; }
              .fib-node--memoized .fib-val { color: #eab308; }
            `}</style>

            <div className="fib-toggle">
              <button className={`fib-t-btn ${viewMode === 'tree' ? 'fib-t-btn--active' : ''}`} onClick={() => setViewMode('tree')}>TREE</button>
              <button className={`fib-t-btn ${viewMode === 'dag' ? 'fib-t-btn--active' : ''}`} onClick={() => setViewMode('dag')}>DAG (MEMO)</button>
            </div>

            <div className="fib-canvas">
              {/* SVG Edges */}
              <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
                {edges.map(e => {
                  const pFrom = nodePos(e.from);
                  const pTo = nodePos(e.to);
                  if (!isVisible(e.to)) return null;
                  
                  let edgeState = 'hidden';
                  if (activeEdges.includes(e.id)) edgeState = 'active';
                  else if (s.computedNodes?.includes(e.from) && (s.computedNodes?.includes(e.to) || s.memoizedNodes?.includes(e.to))) edgeState = 'computed';
                  
                  return (
                    <line
                      key={e.id}
                      x1={`${pFrom.x}%`} y1={pFrom.y + 19}
                      x2={`${pTo.x}%`} y2={pTo.y + 19}
                      className={`fib-edge fib-edge--${edgeState}`}
                    />
                  );
                })}
              </svg>

              {/* HTML Nodes */}
              {nodes.map(nd => {
                const visible = isVisible(nd.id);
                if (!visible && viewMode === 'dag') return null;

                const isActive = s.activeNodeId === nd.id;
                const isComputed = s.computedNodes?.includes(nd.id);
                const isMemoized = s.memoizedNodes?.includes(nd.id);
                
                const val = s.nodeVals?.[nd.id] ?? '?';
                
                let stateClass = '';
                if (isActive) stateClass = 'fib-node--active';
                else if (isMemoized) stateClass = 'fib-node--memoized';
                else if (isComputed) stateClass = 'fib-node--computed';

                const p = nodePos(nd.id);

                return (
                  <div 
                    key={nd.id}
                    className={`fib-node ${visible ? 'fib-node--visible' : ''} ${stateClass}`}
                    style={{ left: `${p.x}%`, top: `${p.y + 19}px` }}
                  >
                    {nd.n}
                    <div className="fib-val">{val}</div>
                  </div>
                );
              })}
            </div>
            
            {/* Memo Table UI */}
            <div style={{ position: 'absolute', bottom: '0px', left: '10px', display: 'flex', gap: '.4rem', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '.7rem', color: '#888' }}>MEMO:</span>
              {[0,1,2,3,4,5].map(k => {
                const computedId = s.computedNodes?.find(id => nodes.find(n => n.id === id)?.n === k);
                const realVal = computedId ? s.nodeVals?.[computedId] : null;
                
                return (
                  <div key={k} style={{ 
                    width: '28px', height: '28px', border: `1px solid ${realVal !== null ? '#22c55e' : 'rgba(255,255,255,.1)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--mono)', fontSize: '.75rem', color: realVal !== null ? '#22c55e' : '#555',
                    background: realVal !== null ? 'rgba(34,197,94,.1)' : 'transparent', borderRadius: '.2rem'
                  }}>
                    {realVal !== null ? realVal : '-'}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
    </VisualizerShell>
  );
};

export const PROBLEM_ID = 'BP_509_FIBONACCI';
export default Fibonacci;
