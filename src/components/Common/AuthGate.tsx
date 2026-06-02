import React, { useState, useRef } from 'react';

interface AuthGateProps {
  onAuth: (userId: string, displayName: string) => void;
}

const ADJECTIVES = ['SILENT', 'VOID', 'QUANTUM', 'CYBER', 'SPECTRAL', 'IRON', 'BINARY', 'PHANTOM', 'NEURAL', 'DARK', 'ROGUE', 'NEON'];
const NOUNS      = ['KNIGHT', 'GHOST', 'CIPHER', 'WOLF', 'ORACLE', 'REAPER', 'VECTOR', 'WRAITH', 'NEXUS', 'PROTOCOL'];

function randHandle() {
  const adj  = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj}_${noun}_${Math.floor(Math.random() * 9000) + 1000}`;
}

const OPERATORS = [
  { img: '/avatar/Monkey D Luffy (1).jpeg', name: 'LUFFY',      role: 'CAPTAIN'    },
  { img: '/avatar/Roronoa Zoro.jpeg',        name: 'ZORO',       role: 'SWORDSMAN'  },
  { img: '/avatar/Sanji (1).jpeg',           name: 'SANJI',      role: 'COOK'       },
  { img: '/avatar/Itachi.jpeg',              name: 'ITACHI',     role: 'AGENT'      },
  { img: '/avatar/Ichigo Kurosaki.jpeg',     name: 'ICHIGO',     role: 'HUNTER'     },
  { img: '/avatar/Doflamingo.jpeg',          name: 'DOFLAMINGO', role: 'BROKER'     },
  { img: '/avatar/saitama.jpeg',             name: 'SAITAMA',    role: 'ONE PUNCH'  },
  { img: '/avatar/Dandadan.jpeg',            name: 'OKARUN',     role: 'OCCULTIST'  },
  { img: '/avatar/Brook.jpeg',               name: 'BROOK',      role: 'MUSICIAN'   },
  { img: '/avatar/Nami_.jpeg',               name: 'NAMI',       role: 'NAVIGATOR'  },
  { img: '/avatar/Franky.jpeg',              name: 'FRANKY',     role: 'SHIPWRIGHT' },
  { img: '/avatar/Usopp.jpeg',               name: 'USOPP',      role: 'SNIPER'     },
];

const ARC_GRID = [
  { n: 1, domain: 'ALGORITHMS',       name: 'THE ECLIPSE',  format: 'LeetCode-style'    },
  { n: 2, domain: 'CYBERSECURITY',    name: 'GRAND LINE',   format: 'CTF Flags'         },
  { n: 3, domain: 'MACHINE LEARNING', name: 'JOHANS LAB',   format: 'Visual Explainers' },
  { n: 4, domain: 'NETWORKS',         name: 'THE KNOT',     format: 'Protocol Analysis' },
  { n: 5, domain: 'DATA STRUCTURES',  name: 'PROPHECY',     format: 'Problem Solving'   },
  { n: 6, domain: 'COMP. PROG',       name: 'ONE PUNCH',    format: 'Competitive Prog'  },
  { n: 7, domain: 'MATHEMATICS',      name: 'UNIT-01',      format: 'Proof-based Q&A'   },
  { n: 8, domain: 'PROBABILITY',      name: 'RUHENHEIM',    format: 'Statistical'       },
];

const VALID = /^[A-Za-z0-9_-]{3,24}$/;

export const AuthGate: React.FC<AuthGateProps> = ({ onAuth }) => {
  const [selectedOp, setSelectedOp] = useState<number | null>(null);
  const [handle, setHandle]         = useState(randHandle());
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [isScrambling, setIsScrambling] = useState(false);
  const formId = useRef(`FORM-${Math.floor(Math.random() * 9000) + 1000}`).current;
  const inputRef = useRef<HTMLInputElement>(null);

  const triggerScramble = (target: string) => {
    if (isScrambling) return;
    setIsScrambling(true);
    let count = 0;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_';
    const iv = setInterval(() => {
      let s = '';
      for (let i = 0; i < target.length; i++) {
        s += i < (count / 12) * target.length ? target[i] : chars[Math.floor(Math.random() * chars.length)];
      }
      setHandle(s);
      if (++count > 12) { clearInterval(iv); setHandle(target); setIsScrambling(false); }
    }, 30);
  };

  const commit = async () => {
    const h = handle.trim().toUpperCase().replace(/\s+/g, '_');
    if (!VALID.test(h)) { setError('3–24 chars. Letters, numbers, _ and - only.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/progress/${encodeURIComponent(h)}`);
      if (!res.ok) throw new Error(`Server ${res.status}`);
      localStorage.setItem('ephemeral_user_id', h);
      localStorage.setItem('ephemeral_display_name', h);
      onAuth(h, h);
    } catch (e: any) {
      setError(`Connection failed: ${e.message}`);
      setLoading(false);
    }
  };

  const op = selectedOp !== null ? OPERATORS[selectedOp] : null;

  return (
    <div className="ag3-root">
      <div className="ag3-scan" />

      {/* NAV */}
      <nav className="ag3-nav">
        <div className="ag3-logo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
          </svg>
          <span><em>E</em>PHEMERAL</span>
          <span className="ag3-logo-tag">v1.3</span>
        </div>
        <div className="ag3-nav-right">
          <span className="ag3-nav-live">
            <span className="ag3-nav-dot" />
            NETWORK ACTIVE · 8 DOMAINS
          </span>
        </div>
      </nav>

      {/* HERO SPLIT */}
      <section className="ag3-hero">

        {/* LEFT — brand info + selected character bg */}
        <div className="ag3-left">
          {op && (
            <img
              src={op.img}
              alt=""
              className="ag3-left-char-bg"
              onError={e => { e.currentTarget.style.display = 'none'; }}
            />
          )}
          <div className="ag3-left-content">
            <div className="ag3-eyebrow">◉ ACN_EPHEMERAL · INTELLIGENCE NETWORK</div>
            <h1 className="ag3-headline">
              <span>OPERATOR</span>
              <span>DEPLOYMENT</span>
              <span>TERMINAL</span>
            </h1>
            <p className="ag3-tagline">
              Multi-domain intelligence academy. Algorithm challenges. Cybersecurity CTFs.
              Machine learning explainers. All in one terminal.
            </p>
            <div className="ag3-stats">
              <div className="ag3-stat">
                <span className="ag3-stat-n">32+</span>
                <span className="ag3-stat-l">EPISODES</span>
              </div>
              <div className="ag3-stat">
                <span className="ag3-stat-n">8</span>
                <span className="ag3-stat-l">DOMAINS</span>
              </div>
              <div className="ag3-stat">
                <span className="ag3-stat-n">50+</span>
                <span className="ag3-stat-l">CHALLENGES</span>
              </div>
            </div>
            <div className="ag3-clearance">
              <div className="ag3-cl-row">
                <span className="ag3-cl-key">CLEARANCE</span>
                <span className="ag3-cl-val">OPEN ACCESS</span>
              </div>
              <div className="ag3-cl-row">
                <span className="ag3-cl-key">AUTH METHOD</span>
                <span className="ag3-cl-val">HANDLE-BASED</span>
              </div>
              <div className="ag3-cl-row">
                <span className="ag3-cl-key">STATUS</span>
                <span className="ag3-cl-val ag3-cl-green">◉ RECRUITING</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — dossier panel */}
        <div className="ag3-right">
          <div className="ag3-dossier">

            {/* Dossier header */}
            <div className="ag3-dossier-hd">
              <span className="ag3-dossier-label">// PERSONNEL FILE</span>
              <span className="ag3-dossier-ref">{formId}</span>
            </div>

            {/* Step 01 — operator selection */}
            <div className="ag3-step-label">01 · SELECT YOUR OPERATOR</div>
            <div className="ag3-ops-grid">
              {OPERATORS.map((o, i) => (
                <button
                  key={i}
                  type="button"
                  className={`ag3-op-card${selectedOp === i ? ' selected' : ''}`}
                  onClick={() => setSelectedOp(i)}
                >
                  <img
                    src={o.img}
                    alt={o.name}
                    className="ag3-op-img"
                    onError={e => { e.currentTarget.style.display = 'none'; }}
                  />
                  <div className="ag3-op-grad" />
                  <span className="ag3-op-name">{o.name}</span>
                  {selectedOp === i && <div className="ag3-op-check">✓</div>}
                </button>
              ))}
            </div>

            {/* Selected operator readout */}
            <div className={`ag3-sel-bar${op ? ' ag3-sel-bar--on' : ''}`}>
              {op ? (
                <>
                  <img
                    src={op.img}
                    alt={op.name}
                    className="ag3-sel-avatar"
                    onError={e => { e.currentTarget.style.display = 'none'; }}
                  />
                  <div className="ag3-sel-info">
                    <span className="ag3-sel-name">{op.name}</span>
                    <span className="ag3-sel-role">{op.role}</span>
                  </div>
                  <span className="ag3-sel-badge">SELECTED</span>
                </>
              ) : (
                <span className="ag3-sel-empty">// No operator selected — any handle accepted</span>
              )}
            </div>

            {/* Step 02 — callsign */}
            <div className="ag3-step-label ag3-step-label--mt">02 · ASSIGN CALLSIGN</div>
            <div className="ag3-handle-wrap">
              <div className="ag3-handle-row">
                <span className="ag3-handle-pre">ID://</span>
                <input
                  ref={inputRef}
                  className="ag3-handle-input"
                  type="text"
                  value={handle}
                  onChange={e => { setHandle(e.target.value.toUpperCase()); setError(''); }}
                  onKeyDown={e => e.key === 'Enter' && commit()}
                  maxLength={24}
                  spellCheck={false}
                  autoComplete="off"
                  placeholder="OPERATOR_HANDLE"
                />
                <button
                  type="button"
                  className={`ag3-rand-btn${isScrambling ? ' scrambling' : ''}`}
                  onClick={() => triggerScramble(randHandle())}
                  disabled={isScrambling}
                  title="Randomize"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                  </svg>
                </button>
              </div>
              {error && <div className="ag3-error">✗ {error}</div>}
              <div className="ag3-hint">Returning operator? Enter your previous handle to restore progress.</div>
            </div>

            <button
              type="button"
              className="ag3-deploy-btn"
              onClick={commit}
              disabled={loading}
            >
              {loading
                ? <><span className="ag3-spinner" /> ESTABLISHING CONNECTION...</>
                : <>▶ DEPLOY OPERATOR</>
              }
            </button>
          </div>
        </div>
      </section>

      {/* ARC DOMAINS */}
      <section className="lg2-arcs-section">
        <div className="lg2-arcs-header">
          <div>
            <div className="lg2-arcs-eyebrow">// CHOOSE YOUR BATTLEFIELD</div>
            <h2 className="lg2-arcs-title">8 DOMAINS. 8 ARCS.</h2>
          </div>
          <span className="lg2-arcs-sub">Each domain has a unique teaching + testing format.</span>
        </div>
        <div className="lg2-arcs-grid">
          {ARC_GRID.map(arc => (
            <div key={arc.n} className={`lg2-arc-card ag3-arc-${arc.n}`}>
              <img
                src={`/one_piece/${arc.n}.jpeg`}
                alt={arc.domain}
                className="lg2-arc-card-img"
                onError={e => { e.currentTarget.style.display = 'none'; }}
              />
              <div className="lg2-arc-card-overlay" />
              <div className="lg2-arc-card-top">
                <span className="lg2-arc-vol">V{arc.n}</span>
                <span className="lg2-arc-format-badge">{arc.format}</span>
              </div>
              <div className="lg2-arc-card-bottom">
                <div className="lg2-arc-domain">{arc.domain}</div>
                <div className="lg2-arc-name">{arc.name}</div>
              </div>
              <div className="lg2-arc-card-bar" />
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="ag3-footer">
        <span>EPHEMERAL_OS</span>
        <span className="ag3-footer-sep">|</span>
        <span>ACN NETWORK</span>
        <span className="ag3-footer-sep">|</span>
        <span>v1.3</span>
        <span className="ag3-footer-sep">|</span>
        <span className="ag3-footer-live">◉ ACTIVE</span>
      </footer>
    </div>
  );
};
