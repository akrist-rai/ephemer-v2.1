# Ephemeral v1.3

A story-driven DSA + CTF learning platform. Users progress through narrative arcs, each mapped to a technical domain (Algorithms, Data Structures, Machine Learning, etc.). Each arc contains episodes with a brief, CTF challenges, and DSA problems backed by step-by-step algorithm visualizers.

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19 + TypeScript, Vite 8 |
| Backend | Koa 2 on Bun runtime |
| Database | PostgreSQL via Neon serverless + Drizzle ORM |
| Code runner | Pyodide 0.27 (in-browser WASM Python) |
| Styling | Single `src/styles/App.css` — no CSS modules, no Tailwind |
| Deployment | Vercel (SPA rewrite + `/api/*` → Koa serverless) |

---

## Dev Scripts

```bash
npm run dev:ui       # Frontend only — http://localhost:5173
npm run dev          # Backend only — PORT defaults to 3000 (Bun watch)
npm run dev:full     # Both together: backend on 3010, frontend proxied to it

npm run build        # Vite production build (zero TS errors required)
npm run db:push      # Push Drizzle schema to Neon
npm run db:seed      # Seed database with arcs/episodes/challenges
```

The Vite dev server proxies `/api/*` to `VITE_API_TARGET` (default `http://localhost:3000`). `dev:full` sets `PORT=3010` and `VITE_API_TARGET=http://localhost:3010` via `concurrently`.

---

## Project Structure

```
src/
├── App.tsx                   # Root: routing, auth, data loading, global state
├── main.tsx
├── types.ts / types/         # Shared types (Arc, Episode, Challenge, GctfState)
│
├── server.ts                 # Koa server entry (Bun + Vercel serverless)
├── config/index.ts           # Server config (env vars, rate limits, CORS, scoring)
├── routes/index.ts           # All API routes under /api prefix
├── controllers/              # Route handlers (content, user, stats, system)
├── services/                 # Business logic (user, episode, challenge, progress, leaderboard, arc, stats)
├── middleware/               # Error handler, rate limit, request ID, logging, body guard
├── validators/index.ts       # Zod schemas for request validation
├── lib/                      # Shared utilities (badges, errors, imageMapping, logger, response, sound)
│
├── db/
│   ├── schema.ts             # Drizzle schema: users, arcs, episodes, challenges, progress
│   └── index.ts              # Neon DB client
│
├── data/
│   ├── content.ts            # Static arc/episode/challenge data (API fallback)
│   ├── dsaContent.ts         # All DSA problem definitions, test cases, study guides
│   ├── ctfChapters.ts        # CTF narrative chapter data
│   └── codex.ts              # Codex/lore entries
│
├── hooks/
│   ├── useApi.ts             # apiRequest() fetch wrapper
│   ├── useCtf.ts             # CTF state machine (flag submission, hints, shake, attempts)
│   └── usePyodide.ts         # Lazy Pyodide loader (CDN, cached singleton)
│
└── components/
    ├── Layout/Navbar.tsx
    ├── Home/                 # Hero, Manifest, Transmissions, ActivityFeed, and widget components
    ├── Series/               # SeriesHero, EpisodeList
    ├── Challenge/            # CTFComponent, ChallengeHeader, Brief, Resources, CodexPanel
    ├── Common/               # AuthGate, Toast, Leaderboard, ProfilePage, AvatarSelectorModal, SearchOverlay
    ├── Effects/              # BootTour (onboarding), CipherText, GlitchText, MatrixRain, PointerGlow, TextScramble
    ├── DSA/
    │   ├── DSAProblemList.tsx
    │   ├── DSAProblemDetail.tsx  # Monaco editor + Pyodide test runner
    │   ├── DSAEpisodePage.tsx
    │   ├── DSAVisualizer.tsx     # Registry + dispatcher (42 visualizers)
    │   └── visualizations/       # 41 individual algorithm visualizers + VisualizerShell
    └── domains/
        ├── types.ts              # DomainPageProps interface
        ├── AlgorithmsPage.tsx, DataStructuresPage.tsx, CompProgPage.tsx,
        │   ProgrammingBasicsPage.tsx, CybersecurityPage.tsx, MachineLearningPage.tsx,
        │   NetworksPage.tsx, MathematicsPage.tsx, ProbabilityPage.tsx
        └── ml/                   # ML episode components (ML_S1E1 … ML_S2E3, MLShared)
```

---

## Routing

Custom hash-free SPA router in `App.tsx` — no React Router.

| URL | Screen |
|-----|--------|
| `/` | Home |
| `/series` | Series browser |
| `/leaderboard` | Leaderboard |
| `/profile` | Profile |
| `/episode/:arcId/:episodeId` | Episode brief tab |
| `/episode/:arcId/:episodeId/ctf` | CTF arena |
| `/episode/:arcId/:episodeId/ctf/:challengeId` | CTF arena with a specific challenge open |
| `/episode/:arcId/:episodeId/resources` | Resources tab |

The active arc's `domain` string determines which `DomainPage` component renders the episode. `DOMAIN_REGISTRY` in `App.tsx` maps domain names to components.

---

## API

All endpoints prefixed `/api`.

### System
| `GET /health` | `GET /ping` |

### Content (read-only)
| Method | Path | Notes |
|--------|------|-------|
| GET | `/arcs` | All arcs |
| GET | `/arcs/:arcId` | Single arc |
| GET | `/episodes/:arcId` | Episodes for an arc |
| GET | `/episodes/:arcId/:episodeId/challenges` | Challenges for an episode |
| GET | `/challenges` | All challenges (filterable by query) |
| GET | `/challenges/:challengeId` | Single challenge |
| GET | `/avatars` | Available avatar images |

### User progress
| Method | Path | Notes |
|--------|------|-------|
| GET | `/progress/:userId` | XP + solve history |
| POST | `/progress/:userId/add-xp` | Award XP (used for calibration bonus) |
| POST | `/submit` | Submit a CTF flag — rate-limited (10 req/min) |

### Leaderboard & stats
| Method | Path |
|--------|------|
| GET | `/leaderboard` |
| GET | `/stats/challenges` — per-challenge solve counts + first blood |
| GET | `/stats/activity` |
| GET | `/stats/profile/:userId` |

---

## Database Schema

```
users       id (PK text), xp, created_at
arcs        id (PK int), title, description, domain, arc_name, acc_color, bg_color, ascii_art, progress_width
episodes    id (PK text), arc_id → arcs, n, title, description, type, min, xp, art, bg, active, locked, done
challenges  id (PK text), episode_id → episodes, tier, category, points, diff, title, scenario, task,
            artifacts (jsonb), flag, attempts_allowed, hint, explanation
progress    (user_id, challenge_id) PK, attempts_used, solved, points_earned, updated_at
```

XP scoring: full points on first attempt, 0.7× on second, 0.4× on third+.

---

## Domain System

Each arc has a `domain` field (e.g. `"ALGORITHMS"`, `"MACHINE LEARNING"`). When navigating into an episode, `App.tsx` looks up the domain in `DOMAIN_REGISTRY` and renders the matching `DomainPage` component. All domain pages receive `DomainPageProps` (arc, episode, challenges, CTF state, navigation helpers) and own their tab layout.

---

## DSA Visualizers

`DSAProblemDetail.tsx` provides a Monaco editor (Python) + Pyodide test runner. The Visualizer tab dispatches to `DSAVisualizer.tsx`, which looks up the problem's ID in `VISUALIZER_REGISTRY` and renders the matching component.

All 41 algorithm visualizers extend `VisualizerShell.tsx` — a shared engine that provides play/pause/step controls and a code panel. Each visualizer supplies only its step generator and render function.

**Adding a visualizer:**
1. Create `src/components/DSA/visualizations/MyAlgo.tsx` using `VisualizerShell`.
2. Register it in `VISUALIZER_REGISTRY` in `DSAVisualizer.tsx`.
3. Add the problem definition + test cases to `src/data/dsaContent.ts`.

CSS for visualizers uses the `viz-*` prefix namespace in `App.css`.

---

## Pyodide (In-browser Python)

`usePyodide` lazy-loads Pyodide (~10 MB WASM) from CDN on first use. The instance is cached on `window._ephPyodide`. The hook tracks `pyStatus` (`idle | loading | running | done | error`).

---

## Auth

Client-side only. User enters a display name; app generates a UUID stored in `localStorage` (`ephemeral_user_id`, `ephemeral_display_name`). No passwords, no sessions. The UUID is passed to all API calls as `userId`.

---

## Static Fallback

If the API is unreachable at startup, `App.tsx` silently falls back to `src/data/content.ts` (static arcs/episodes/challenges). UI stays fully functional; progress won't persist.

---

## Deployment (Vercel)

`vercel.json` rewrites `/api/:path*` → `/api/index.ts` (Koa as a Vercel serverless function) and `/:path*` → `/index.html` (SPA). Build command: `bun run build`. Output directory: `dist/`.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | — | Neon PostgreSQL connection string |
| `PORT` | `3000` | Backend port |
| `NODE_ENV` | `development` | `development` / `production` |
| `CORS_ORIGIN` | `*` | Allowed CORS origin |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate limit window (ms) |
| `RATE_LIMIT_MAX` | `100` | Global max requests per window |
| `RATE_LIMIT_SUBMIT_MAX` | `10` | Max flag submissions per window |
| `BODY_LIMIT` | `256kb` | JSON body size limit |
| `VITE_API_TARGET` | `http://localhost:3000` | Frontend API proxy target (dev only) |

---

## Styling Rules

- All styles in `src/styles/App.css`. No CSS modules, no Tailwind, no inline styles in TSX.
- Design tokens declared as CSS custom properties in `:root` (Synth Sunset palette).
- Use existing tokens — don't hardcode hex values.
- Shared visualizer classes use the `viz-*` prefix.

---

## Static Images (`public/images/`)

### Folder layout

| Folder | Count | Filename range | Shape |
|--------|-------|----------------|-------|
| `backgrounds/` | 5 | `0xBG001w` – `0xBG005w` | wide (1.5–2.4:1) |
| `arc-covers/` | 9 | `0xAC001p` – `0xAC009p` | portrait |
| `episodes/` | 83 | `0xEP001p` – `0xEP083t` | portrait / tall |
| `avatars/` | 23 | `0xAV001s` – `0xAV023s` | square / near-square |
| `misc/` | 3 | `0xMC001x` – `0xMC003x` | originals with malformed names |

### Naming convention — `0x[ROLE][SEQ][ASP].jpeg`

- **ROLE** — placement category (`BG`, `AC`, `EP`, `AV`, `MC`)
- **SEQ** — zero-padded slot number within that category
- **ASP** — shape hint: `w` wide · `s` square · `p` portrait · `t` tall

Example: `0xEP023p.jpeg` = episode thumbnail #23, portrait orientation.

### Resolution → placement

| Aspect ratio | Used as |
|---|---|
| > 1.5:1 (wide) | Full-bleed page backgrounds |
| ~1:1 (square) | Avatar circular/square crops |
| 0.58–0.85 (portrait) | Episode cards, arc covers |
| < 0.58 (tall) | Tall episode panels / mobile splash |

### Arc cover assignments

Arc covers are thematically matched to their domain — e.g. `0xAC001p` (Romance Dawn One Piece poster) → Algorithms arc; `0xAC002p` (Shibuya Station noir) → Cybersecurity.

### Palette

All images share a dominant cobalt-blue + neon-red/orange palette that aligns with `--cyber-blue` and `--red` from the Synth Sunset token system. The bunny-series (`AV001`–`AV005`) is the tightest palette cluster.

### `imageMapping.ts`

`src/lib/imageMapping.ts` is fully reconfigured to use the `/images/` path prefix:

- `getEpisodeImage(id)` → resolves to `/images/episodes/0xEP…`
- `DEFAULT_ARC_COVERS` → `/images/arc-covers/0xAC…`
- `BG_IMAGES` → `/images/backgrounds/0xBG…`
- `HERO_IMAGES` → preserves existing `/avatar/` paths for backward compatibility
