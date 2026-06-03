import React, { useCallback } from 'react';
import { DSA_PROBLEMS, getDsaProblemsForEpisode } from '../../data/dsaContent';
import { DSAProblemList } from '../DSA/DSAProblemList';
import { DSAProblemDetail } from '../DSA/DSAProblemDetail';
import { playSound } from '../../lib/sound';
import type { DomainPageProps } from './types';

/**
 * Generic layout for all DSA-style domains (Algorithms, Data Structures,
 * Comp. Prog, Programming Basics). Arc accColor comes from arc.accColor.
 * To add a new DSA domain: add the arc to content.ts and map it to 'dsa'
 * in src/data/domains.ts — no new component needed.
 */
export const DSALayout: React.FC<DomainPageProps> = ({
  arc, episode, challenges, gctf, submitFlag, setUserXp,
  navigate, episodeBasePath, selectedProblemId,
}) => {
  const accColor = arc?.accColor ?? '#00c8ff';
  const challengeIds = challenges.map(c => c.id);
  const problems = getDsaProblemsForEpisode(episode?.id ?? '', challengeIds);
  const selectedProblem = selectedProblemId ? DSA_PROBLEMS[selectedProblemId] : null;
  const selectedChallenge = selectedProblemId ? challenges.find(c => c.id === selectedProblemId) ?? null : null;

  const handleSelect = useCallback((id: string) => {
    navigate(`${episodeBasePath}/ctf/${encodeURIComponent(id)}`);
  }, [navigate, episodeBasePath]);

  const handleBack = useCallback(() => {
    navigate(`${episodeBasePath}/ctf`);
  }, [navigate, episodeBasePath]);

  const handleMarkSolved = useCallback(() => { playSound.success(); }, []);

  if (!episode || !arc) return (
    <div className="ds-page">
      <div className="ds-center-state"><div className="ds-welcome-title">LOADING…</div></div>
    </div>
  );

  if (problems.length === 0) return (
    <div className="ds-page">
      <div className="ds-center-state">
        <div className="ds-welcome-icon">◌</div>
        <div className="ds-welcome-title">CONTENT COMING SOON</div>
      </div>
    </div>
  );

  return (
    <div className="ds-page">
      {selectedProblem && selectedChallenge ? (
        <DSAProblemDetail
          problem={selectedProblem}
          challenge={selectedChallenge}
          gctf={gctf}
          submitFlag={submitFlag}
          allChallenges={challenges}
          setUserXp={setUserXp}
          onMarkSolved={handleMarkSolved}
          accColor={accColor}
          episodeTitle={episode.title}
          episodeId={episode.id}
          onBack={handleBack}
        />
      ) : (
        <DSAProblemList
          problems={problems}
          challenges={challenges}
          gctf={gctf}
          selectedId={selectedProblemId ?? null}
          onSelect={handleSelect}
          episodeTitle={episode.title}
          episodeXp={episode.xp}
          episodeId={episode.id}
          accColor={accColor}
        />
      )}
    </div>
  );
};
