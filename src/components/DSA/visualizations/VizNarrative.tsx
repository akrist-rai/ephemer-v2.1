import React from 'react';

export type VizOpType = 'read' | 'write' | 'compare' | 'found' | 'swap';

const OP_COLORS: Record<VizOpType | 'done', string> = {
  read:    '#06b6d4',
  write:   '#f59e0b',
  compare: '#a855f7',
  found:   '#22c55e',
  swap:    '#f97316',
  done:    '#22c55e',
};

const OP_LABELS: Record<VizOpType | 'done', string> = {
  read:    'READ',
  write:   'WRITE',
  compare: 'COMPARE',
  found:   'FOUND',
  swap:    'SWAP',
  done:    'DONE',
};

interface Props {
  eq: string;
  desc: string;
  op?: VizOpType;
  accColor: string;
  stepKey: number;
  isDone: boolean;
}

export const VizNarrative: React.FC<Props> = ({ eq, desc, op, accColor, stepKey, isDone }) => {
  const effectiveOp: (VizOpType | 'done') | undefined = isDone ? 'done' : op;
  const eqColor = isDone ? '#22c55e' : accColor;
  const opColor = effectiveOp ? OP_COLORS[effectiveOp] : undefined;

  return (
    <div className="viz-narrative">
      <div key={stepKey} className="viz-narrative-inner">
        <div className="viz-narrative-top">
          {effectiveOp && opColor && (
            <span
              className="viz-op-badge"
              style={{
                background: opColor + '18',
                borderColor: opColor + '55',
                color: opColor,
              }}
            >
              {OP_LABELS[effectiveOp]}
            </span>
          )}
          <span className="viz-narrative-eq" style={{ color: eqColor }}>
            {eq}
          </span>
        </div>
        <span className="viz-narrative-desc">{desc}</span>
      </div>
    </div>
  );
};
