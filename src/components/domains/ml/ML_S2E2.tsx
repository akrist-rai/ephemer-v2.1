import React from 'react';
import type { Arc, Episode } from '../../../types';

const ComingSoon: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <div className="mlv-stub">
    <div className="mlv-stub-icon">◉</div>
    <div className="mlv-stub-title">{title}</div>
    <p className="mlv-stub-sub">{hint}</p>
  </div>
);

export const S2E2Signal: React.FC<{ arc: Arc | null; episode: Episode | null }> = () => (
  <div className="mlv-frame">
    <div className="mlv-head">
      <h2 className="mlv-headline">
        Decision Trees split data by <em className="mlv-em">information gain</em>.
      </h2>
      <p className="mlv-sub">
        A decision tree recursively partitions the feature space, choosing the split that maximally reduces entropy.
        Each leaf predicts the majority class of the training points it contains.
      </p>
    </div>

    <div className="mlv-stub">
      <div className="mlv-stub-icon">🌳</div>
      <div className="mlv-stub-title">Interactive Tree Builder</div>
      <p className="mlv-stub-sub">
        Coming in the next batch — click on a 2D dataset to watch splits form, see entropy decrease at each node,
        and control max depth to observe pruning effects.
      </p>
    </div>

    <div className="mlv-concepts">
      {([
        { icon: 'H', text: 'Entropy H(S) = −Σ pᵢ log₂(pᵢ). A perfectly pure node (all one class) has entropy 0. A 50/50 split has entropy 1 — maximum uncertainty.' },
        { icon: 'IG', text: 'Information Gain IG = H(parent) − Σ (|child|/|parent|) · H(child). The algorithm greedily picks the split with the highest IG at each node.' },
        { icon: '↓', text: 'Deep trees memorize training data (overfitting). Pruning and max-depth limits control variance — the same bias–variance tradeoff as polynomial degree.' },
      ] as { icon: string; text: string }[]).map((c, i) => (
        <div key={i} className="mlv-concept">
          <span className="mlv-concept-icon">{c.icon}</span>
          <span className="mlv-concept-text">{c.text}</span>
        </div>
      ))}
    </div>
  </div>
);

export const S2E2Playground: React.FC = () => (
  <ComingSoon
    title="Decision Tree Playground"
    hint="Coming in the next batch — add labeled points and watch the tree split recursively."
  />
);

export const S2E2Synapse: React.FC = () => (
  <ComingSoon
    title="Entropy Calculator"
    hint="Coming in the next batch — compute information gain for candidate splits and choose the best one."
  />
);
