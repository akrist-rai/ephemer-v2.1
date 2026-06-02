import React, { useEffect } from 'react';
import type { VizCodeLine, VizStep } from './VisualizerShell';

interface Props {
  open: boolean;
  onClose: () => void;
  codeLines: VizCodeLine[];
  filename: string;
  step: VizStep;
  accColor: string;
}

export const VizCodeDrawer: React.FC<Props> = ({ open, onClose, codeLines, filename, step, accColor }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="viz-drawer-backdrop" onClick={onClose} />
      <div className="viz-drawer">
        <div className="viz-drawer-header">
          <span className="viz-chrome-dot viz-chrome-dot-r" />
          <span className="viz-chrome-dot viz-chrome-dot-y" />
          <span className="viz-chrome-dot viz-chrome-dot-g" />
          <span className="viz-drawer-filename">{filename}</span>
          <button type="button" className="viz-drawer-close" onClick={onClose} aria-label="Close code panel">
            ✕
          </button>
        </div>

        <div className="viz-drawer-code">
          {codeLines.map(({ html }, i) => {
            const active = step.codeLines?.includes(i) ?? false;
            return (
              <div
                key={i}
                className={`viz-code-line${active ? ' viz-code-line--active' : ''}`}
                style={active ? { borderLeftColor: accColor + '99' } : undefined}
              >
                <span className="viz-ln">{i + 1}</span>
                <span className="viz-gutter">{active ? '▶' : ''}</span>
                {/* eslint-disable-next-line react/no-danger */}
                <span className="viz-code-text" dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            );
          })}
        </div>

        {step.vars && step.vars.length > 0 && (
          <div className="viz-vars">
            {step.vars.map(({ n, v }) => (
              <div key={n} className="viz-var">
                <span className="viz-var-n">{n}</span>
                <span className="viz-var-v" key={`${n}:${v}`}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
