import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { VizNarrative } from './VizNarrative';
import { VizFilmStrip } from './VizFilmStrip';
import { VizCodeDrawer } from './VizCodeDrawer';

export type VizOpType = 'read' | 'write' | 'compare' | 'found' | 'swap';

export interface VizStep {
  eq: string;
  desc: string;
  codeLines: number[];
  vars: Array<{ n: string; v: string }>;
  done?: boolean;
  op?: VizOpType;
  phase?: string;
}

export interface VizCodeLine {
  html: string;
}

interface Props {
  steps: VizStep[];
  codeLines: VizCodeLine[];
  filename: string;
  doneResult: string;
  accColor: string;
  children: (step: VizStep, stepIdx: number) => React.ReactNode;
}

export const VisualizerShell: React.FC<Props> = ({
  steps, codeLines, filename, doneResult, accColor, children,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [codeOpen, setCodeOpen] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const step = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;
  const isDone = !!step.done;

  const advance = useCallback(() => {
    setStepIdx(p => {
      if (p >= steps.length - 1) { setPlaying(false); return p; }
      return p + 1;
    });
  }, [steps.length]);

  useEffect(() => {
    if (playing) intervalRef.current = setInterval(advance, speed);
    else if (intervalRef.current) clearInterval(intervalRef.current);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, speed, advance]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); setStepIdx(s => Math.min(steps.length - 1, s + 1)); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); setStepIdx(s => Math.max(0, s - 1)); }
      else if (e.key === ' ') { e.preventDefault(); if (isLast) { setStepIdx(0); setPlaying(true); } else setPlaying(p => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLast, steps.length]);

  const handlePlay = useCallback(() => {
    if (isLast) { setStepIdx(0); setPlaying(true); } else setPlaying(p => !p);
  }, [isLast]);

  const handleJump = useCallback((idx: number) => {
    setPlaying(false);
    setStepIdx(idx);
  }, []);

  const staticCss = useMemo(() => `
    .viz-play-btn{border-color:${accColor}66;color:${accColor}}
    .viz-play-btn:hover{border-color:${accColor};background:${accColor}22}
    ${playing ? `.viz-play-ring{animation:vizRing 1.2s ease-out infinite}@keyframes vizRing{0%{box-shadow:0 0 0 0 ${accColor}66}70%{box-shadow:0 0 0 12px ${accColor}00}100%{box-shadow:0 0 0 0 ${accColor}00}}` : ''}
  `, [accColor, playing]);

  const stepLabel = stepIdx === 0 ? 'START' : isLast ? '✓ DONE' : `${stepIdx} / ${steps.length - 2}`;

  return (
    <>
      <style>{staticCss}</style>
      <div className="viz-theater">

        {/* ── Header strip ── */}
        <div className="viz-theater-header">
          <span className="viz-theater-filename">{filename}</span>
          <span className="viz-theater-step">{stepLabel}</span>
          <button
            type="button"
            className={`viz-code-toggle${codeOpen ? ' viz-code-toggle--open' : ''}`}
            onClick={() => setCodeOpen(o => !o)}
            title="Toggle code panel"
          >
            &lt;/&gt;
          </button>
        </div>

        {/* ── Main stage: algorithm-specific rendering ── */}
        <div className="viz-stage">
          {children(step, stepIdx)}
          {isDone && (
            <div className="viz-done-bar">
              <span className="viz-done-check">✓</span>
              <span className="viz-done-text">COMPLETE</span>
              <span className="viz-done-result">{doneResult}</span>
              <button
                type="button"
                className="viz-replay"
                onClick={() => { setPlaying(false); setStepIdx(0); }}
              >
                ↺ REPLAY
              </button>
            </div>
          )}
        </div>

        {/* ── Narrative card ── */}
        <VizNarrative
          eq={step.eq}
          desc={step.desc}
          op={step.op}
          accColor={accColor}
          stepKey={stepIdx}
          isDone={isDone}
        />

        {/* ── Film-strip timeline ── */}
        <VizFilmStrip
          total={steps.length}
          current={stepIdx}
          steps={steps}
          accColor={accColor}
          onJump={handleJump}
        />

        {/* ── Control bar ── */}
        <div className="viz-controls">
          <button type="button" className="viz-btn" onClick={() => { setPlaying(false); setStepIdx(0); }} disabled={stepIdx === 0} title="Reset">|◀</button>
          <button type="button" className="viz-btn" onClick={() => { setPlaying(false); setStepIdx(s => Math.max(0, s - 1)); }} disabled={stepIdx === 0} title="Prev">◀</button>
          <div className="viz-play-ring">
            <button type="button" className="viz-btn viz-play-btn" onClick={handlePlay} title={playing ? 'Pause' : 'Play'}>
              {playing ? '⏸' : '▶'}
            </button>
          </div>
          <button type="button" className="viz-btn" onClick={() => { setPlaying(false); setStepIdx(s => Math.min(steps.length - 1, s + 1)); }} disabled={isLast} title="Next step">▸</button>
          <button type="button" className="viz-btn" onClick={() => { setPlaying(false); setStepIdx(steps.length - 1); }} disabled={isLast} title="Jump to end">▶|</button>
          <div className="viz-speed-wrap">
            <span className="viz-speed-lbl">SPD</span>
            <input
              type="range"
              aria-label="Playback speed"
              className="viz-speed-slider"
              min={300} max={2000} step={200}
              value={2000 - speed + 300}
              onChange={e => setSpeed(2000 - Number(e.target.value) + 300)}
            />
          </div>
          <span className="viz-kbd">← → SPACE</span>
        </div>
      </div>

      {/* ── Code drawer overlay ── */}
      <VizCodeDrawer
        open={codeOpen}
        onClose={() => setCodeOpen(false)}
        codeLines={codeLines}
        filename={filename}
        step={step}
        accColor={accColor}
      />
    </>
  );
};
