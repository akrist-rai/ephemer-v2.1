import React, { useState } from 'react';
import type { Challenge, GctfState } from '../../types';
import type { DSAProblem } from '../../data/dsaContent';
import { getEpisodeImage } from '../../lib/imageMapping';
import { playSound } from '../../lib/sound';
import { GlitchText } from '../Effects/GlitchText';
import { CipherText } from '../Effects/CipherText';
import { TextScramble } from '../Effects/TextScramble';

type DiffFilter = 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';

const TOPIC_ICONS: Record<string, string> = {
  'Arrays': '▦', 'Strings': '░', 'Hash Maps': '▣', 'Dynamic Programming': '◫',
  'Greedy': '▶', 'Mathematics': '∑', 'Two Pointers': '⟺', 'Prefix Sums': '∫',
  'Sorting': '⇅', 'Simulation': '⟳', 'Binary Search': '◑', 'Recursion': '↻',
  'Backtracking': '↩', 'Linked Lists': '⬡', 'Trees': '⌥', 'Graphs': '⬢',
  'Stacks': '⊟', 'Sliding Window': '⊐', 'General': '◈',
};

const DIFF_META: Record<string, { color: string; icon: string; label: string }> = {
  easy:   { color: 'var(--crt)',  icon: '◇', label: 'EASY' },
  medium: { color: 'var(--gold)', icon: '◈', label: 'MED'  },
  hard:   { color: 'var(--red)',  icon: '◆', label: 'HARD' },
};

const TAG_TO_TOPIC: Record<string, string> = {
  'Array': 'Arrays', 'Dynamic Programming': 'Dynamic Programming', 'Greedy': 'Greedy',
  'String': 'Strings', 'Hash Table': 'Hash Maps', 'Two Pointers': 'Two Pointers',
  'Math': 'Mathematics', 'Recursion': 'Recursion', 'Backtracking': 'Backtracking',
  'Binary Search': 'Binary Search', 'Linked List': 'Linked Lists', 'Tree': 'Trees',
  'Graph': 'Graphs', 'Stack': 'Stacks', 'Sorting': 'Sorting', 'Prefix Sum': 'Prefix Sums',
  'Sliding Window': 'Sliding Window', 'Simulation': 'Simulation',
};

const TOPIC_ORDER = [
  'Arrays', 'Strings', 'Hash Maps', 'Dynamic Programming', 'Greedy',
  'Mathematics', 'Two Pointers', 'Prefix Sums', 'Sorting', 'Simulation',
  'Binary Search', 'Recursion', 'Backtracking', 'Linked Lists', 'Trees',
  'Graphs', 'Stacks', 'Sliding Window',
];

function topicFromTags(tags: string[]): string {
  for (const tag of tags) { if (TAG_TO_TOPIC[tag]) return TAG_TO_TOPIC[tag]; }
  return tags[0] ?? 'General';
}

function sortTopics(topics: string[]): string[] {
  return [...topics].sort((a, b) => {
    const ai = TOPIC_ORDER.indexOf(a);
    const bi = TOPIC_ORDER.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

interface DSAProblemListProps {
  problems: DSAProblem[];
  challenges: Challenge[];
  gctf: GctfState;
  selectedId: string | null;
  onSelect: (id: string) => void;
  episodeTitle: string;
  episodeXp: number;
  episodeId?: string;
  accColor: string;
}

export const DSAProblemList: React.FC<DSAProblemListProps> = ({
  problems, challenges, gctf, onSelect, episodeTitle, episodeXp, episodeId, accColor,
}) => {
  void episodeXp;
  const coverImg = episodeId ? getEpisodeImage(episodeId) : null;
  const [query, setQuery] = useState('');
  const [diffFilter, setDiffFilter] = useState<DiffFilter>('ALL');
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  const solvedCount = problems.filter(p => gctf.solved[p.id]?.solved).length;
  const totalXp = problems.reduce((sum, p) => sum + (gctf.solved[p.id]?.pts_earned ?? 0), 0);
  const pct = problems.length > 0 ? Math.round((solvedCount / problems.length) * 100) : 0;

  const getTitle = (prob: DSAProblem) => {
    const ch = challenges.find(c => c.id === prob.id);
    return ch?.title ?? prob.leetcodeSlug.replace(/-/g, ' ');
  };

  const filtered = problems.filter(prob => {
    const diff = prob.difficulty.toUpperCase();
    if (diffFilter !== 'ALL' && diff !== diffFilter) return false;
    if (activeTopic && topicFromTags(prob.tags) !== activeTopic) return false;
    if (query) {
      const q = query.toLowerCase();
      const title = getTitle(prob).toLowerCase();
      return title.includes(q) || String(prob.leetcodeNum).includes(q) || prob.tags.some(t => t.toLowerCase().includes(q));
    }
    return true;
  });

  // Group filtered problems by topic
  const topicMap = new Map<string, DSAProblem[]>();
  for (const prob of filtered) {
    const topic = topicFromTags(prob.tags);
    if (!topicMap.has(topic)) topicMap.set(topic, []);
    topicMap.get(topic)!.push(prob);
  }
  const sortedTopics = sortTopics([...topicMap.keys()]);

  // All topics from full problem set (for chip bar)
  const allTopics = sortTopics([...new Set(problems.map(p => topicFromTags(p.tags)))]);

  // Per-topic progress widths injected via data-topic attribute selectors
  const topicProgressCss = allTopics.map(topic => {
    const topicProbs = problems.filter(p => topicFromTags(p.tags) === topic);
    const topicSolved = topicProbs.filter(p => gctf.solved[p.id]?.solved).length;
    const topicPct = topicProbs.length > 0 ? Math.round((topicSolved / topicProbs.length) * 100) : 0;
    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `.dsa-topic-section[data-topic="${slug}"] .dsa-topic-section-prog-fill{width:${topicPct}%}`;
  }).join('');

  // Scope CSS drives all dynamic colors — no inline styles needed
  const scopeCss = `
    .dsa-wrap{--dsa-acc:${accColor};--dsa-pct:${pct}%}
    .dsa-progress-fill{width:var(--dsa-pct);background:${accColor};color:${accColor}}
    .dsa-board-title{color:${accColor}}
    .dsa-stat-block:first-child .dsa-stat-val{color:${accColor}}
    .dsa-topic-chip.on{color:${accColor};border-color:${accColor}}
    .dsa-topic-section-prog-fill{background:${accColor}}
    .dsa-board-cover{border-color:${accColor}33;box-shadow:0 0 12px ${accColor}22}
    ${topicProgressCss}
  `;

  return (
    <>
      <style>{scopeCss}</style>
      <div className="dsa-wrap">

        {/* Board header */}
        <div className="dsa-board-hdr">
          {coverImg && (
            <img src={coverImg} alt="" aria-hidden="true" className="dsa-board-hdr-bg" />
          )}
          <div className="dsa-board-hdr-left">
            <div className="dsa-board-eyebrow">
              <GlitchText text={`// DSA_LAB · ${episodeTitle}`} triggerOnHover={false} color={accColor} />
            </div>
            <h2 className="dsa-board-title">
              <CipherText text="ALGORITHM LAB" speed={20} delay={200} />
            </h2>
            <p className="dsa-board-sub">Focused algorithm practice for this episode.</p>
          </div>
          <div className="dsa-board-hdr-right">
            <div className="dsa-board-stats">
              <div className="dsa-stat-block">
                <span className="dsa-stat-val">{solvedCount}/{problems.length}</span>
                <span className="dsa-stat-lbl">SOLVED</span>
              </div>
              <div className="dsa-stat-sep" />
              <div className="dsa-stat-block">
                <span className="dsa-stat-val dsa-stat-val--xp">{totalXp}</span>
                <span className="dsa-stat-lbl">XP EARNED</span>
              </div>
              <div className="dsa-stat-sep" />
              <div className="dsa-stat-block">
                <span className="dsa-stat-val dsa-stat-val--pct">{pct}%</span>
                <span className="dsa-stat-lbl">COMPLETE</span>
              </div>
            </div>
            {coverImg && (
              <div className="dsa-board-cover">
                <img src={coverImg} alt={episodeTitle} className="dsa-board-cover-img" />
                <div className="dsa-board-cover-glow" />
              </div>
            )}
          </div>
        </div>

        {/* Progress rail */}
        <div className="dsa-progress-rail">
          <div className="dsa-progress-fill" />
        </div>

        {/* Difficulty filter + search */}
        <div className="dsa-filter-strip">
          {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as DiffFilter[]).map(d => {
            const m = DIFF_META[d.toLowerCase()];
            const active = diffFilter === d;
            const activeCss = active && m ? `border-color:${m.color};color:${m.color}` : '';
            return (
              <button
                key={d}
                type="button"
                className={`dsa-filter-btn dsa-filter-btn--${d.toLowerCase()}${active ? ' on' : ''}`}
                onClick={() => { setDiffFilter(d); playSound.click(); }}
                data-active-css={activeCss}
              >
                {m && <span className="dsa-filter-icon">{m.icon}</span>}
                {d}
              </button>
            );
          })}
          <div className="dsa-filter-search">
            <input
              type="text"
              className="dsa-search-input"
              placeholder="Search problems…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              spellCheck={false}
            />
          </div>
          <span className="dsa-filter-count">{filtered.length} PROBLEMS</span>
        </div>

        {/* Difficulty filter active color injection */}
        {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as DiffFilter[]).map(d => {
          const m = DIFF_META[d.toLowerCase()];
          if (!m || diffFilter !== d) return null;
          return (
            <style key={d}>{`.dsa-filter-btn--${d.toLowerCase()}.on{border-color:${m.color}!important;color:${m.color}!important}`}</style>
          );
        })}

        {/* Topic chip bar */}
        <div className="dsa-topic-bar">
          <button
            type="button"
            className={`dsa-topic-chip${activeTopic === null ? ' on' : ''}`}
            onClick={() => { setActiveTopic(null); playSound.click(); }}
          >
            ALL TOPICS
          </button>
          {allTopics.map(topic => {
            const topicProbs = problems.filter(p => topicFromTags(p.tags) === topic);
            const topicSolved = topicProbs.filter(p => gctf.solved[p.id]?.solved).length;
            return (
              <button
                key={topic}
                type="button"
                className={`dsa-topic-chip${activeTopic === topic ? ' on' : ''}`}
                onClick={() => { setActiveTopic(prev => prev === topic ? null : topic); playSound.click(); }}
              >
                {topic}
                <span className="dsa-topic-chip-count">{topicSolved}/{topicProbs.length}</span>
              </button>
            );
          })}
        </div>

        {/* Topic sections */}
        <div className="dsa-topic-sections">
          {filtered.length === 0 && (
            <div className="dsa-no-match">NO PROBLEMS MATCH YOUR FILTER</div>
          )}
          {sortedTopics.map(topic => {
            const topicProbs = topicMap.get(topic)!;
            const topicSolved = topicProbs.filter(p => gctf.solved[p.id]?.solved).length;
            const topicPct = topicProbs.length > 0 ? Math.round((topicSolved / topicProbs.length) * 100) : 0;

            const topicSlug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return (
              <div key={topic} className="dsa-topic-section" data-topic={topicSlug}>
                <div className="dsa-topic-section-hdr">
                  <span className="dsa-topic-section-name">
                    <span className="dsa-topic-icon" aria-hidden="true">{TOPIC_ICONS[topic] ?? '◈'}</span>
                    <TextScramble text={topic} triggerOnHover />
                  </span>
                  <div className="dsa-topic-section-right">
                    <span className="dsa-topic-section-count">{topicSolved}/{topicProbs.length} SOLVED</span>
                    <div className="dsa-topic-section-prog-rail">
                      <div className="dsa-topic-section-prog-fill" />
                    </div>
                  </div>
                </div>

                <div className="ctf-grid">
                  {topicProbs.map(prob => {
                    const ch = challenges.find(c => c.id === prob.id);
                    const title = getTitle(prob);
                    const isSolved = !!gctf.solved[prob.id]?.solved;
                    const diffKey = prob.difficulty.toLowerCase();
                    const meta = DIFF_META[diffKey] ?? { color: 'var(--paper)', icon: '□', label: prob.difficulty.toUpperCase() };
                    const threshold = diffKey === 'easy' ? 1 : diffKey === 'medium' ? 2 : 3;

                    return (
                      <button
                        type="button"
                        key={prob.id}
                        className={`ctf-card ${isSolved ? 'ctf-card--ok' : ''}`}
                        onClick={() => { onSelect(prob.id); playSound.click(); }}
                        aria-label={`Open ${title}`}
                        style={{ borderColor: isSolved ? 'var(--crt)' : 'rgba(255,255,255,.06)', '--ch-col': meta.color } as React.CSSProperties}
                      >
                        <div className="ctf-card-accent" style={{ background: meta.color }} />

                        <div className="ctf-card-top">
                          <span className="ctf-card-cat" style={{ color: meta.color }}>
                            {meta.icon} {meta.label}
                          </span>
                          <span className="ctf-card-pts" style={{ color: isSolved ? 'var(--crt)' : meta.color }}>
                            {isSolved
                              ? `+${gctf.solved[prob.id]?.pts_earned ?? ch?.points ?? 100} ✓`
                              : `${ch?.points ?? 100} XP`}
                          </span>
                        </div>

                        <div className="ctf-card-title">
                          <GlitchText text={title} triggerOnHover color={meta.color} />
                        </div>
                        <div className="ctf-card-id">#{prob.leetcodeNum}</div>

                        <div className="ctf-card-foot">
                          <div className="ctf-diff-pips">
                            {[1, 2, 3].map(i => (
                              <div
                                key={i}
                                className="ctf-diff-pip"
                                style={{ background: i <= threshold ? meta.color : 'rgba(255,255,255,.08)' }}
                              />
                            ))}
                            <span className="ctf-diff-lbl" style={{ color: meta.color }}>{meta.label}</span>
                          </div>
                          <div className="ctf-card-badges">
                            {prob.tags.slice(0, 1).map(t => (
                              <span key={t} className="ctf-owned">{t.toUpperCase()}</span>
                            ))}
                            {isSolved && <span className="ctf-owned">SOLVED</span>}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </>
  );
};
