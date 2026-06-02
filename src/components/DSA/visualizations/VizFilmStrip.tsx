import React, { useRef, useEffect } from 'react';

interface StepMeta {
  phase?: string;
  done?: boolean;
}

interface Props {
  total: number;
  current: number;
  steps: StepMeta[];
  accColor: string;
  onJump: (idx: number) => void;
}

export const VizFilmStrip: React.FC<Props> = ({ total, current, steps, accColor, onJump }) => {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const dots = track.querySelectorAll('.viz-dot');
    const dot = dots[current] as HTMLElement | undefined;
    if (dot) dot.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
  }, [current]);

  // Build phase boundary map
  const phaseStarts = new Map<number, string>();
  let lastPhase: string | undefined;
  for (let i = 0; i < steps.length; i++) {
    const p = steps[i].phase;
    if (p && p !== lastPhase) {
      phaseStarts.set(i, p);
      lastPhase = p;
    }
  }
  const hasPhases = phaseStarts.size > 0;

  return (
    <div className="viz-filmstrip">
      <div className="viz-filmstrip-track" ref={trackRef}>
        {Array.from({ length: total }, (_, i) => {
          const phaseLabel = phaseStarts.get(i);
          const state = i < current ? 'past' : i === current ? 'current' : 'future';
          const dotStyle =
            state === 'current'
              ? { background: accColor, boxShadow: `0 0 8px ${accColor}99` }
              : state === 'past'
              ? { background: accColor + '66' }
              : undefined;

          return (
            <React.Fragment key={i}>
              {hasPhases && phaseLabel && (
                <span className="viz-filmstrip-phase">{phaseLabel}</span>
              )}
              <button
                type="button"
                className={`viz-dot viz-dot--${state}`}
                style={dotStyle}
                onClick={() => onJump(i)}
                title={`Step ${i}`}
                aria-label={`Jump to step ${i + 1}`}
              />
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
