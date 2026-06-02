/**
 * Image mapping for arc covers, episode thumbnails, UI backgrounds, and avatars.
 *
 * Hex naming convention: 0x[ROLE][SEQ][ASP]
 *   ROLE  BG=background  AC=arc-cover  AV=avatar  EP=episode  MC=misc
 *   SEQ   3-digit zero-padded sequence (001–999)
 *   ASP   w=wide(>1.5:1)  s=square(~1:1)  p=portrait(<0.85)  t=tall(<0.58)
 *
 * Folder layout under /public/images/:
 *   backgrounds/  – 5 wide-landscape UI backgrounds  (0xBG001w–0xBG005w)
 *   arc-covers/   – 9 arc cover images, one per arc  (0xAC001p–0xAC009p)
 *   episodes/     – 83 episode thumbnails             (0xEP001p–0xEP083t)
 *   avatars/      – 23 profile avatar choices         (0xAV001s–0xAV023s)
 *   misc/         – 3 uncategorised assets            (0xMC001x–0xMC003x)
 *
 * Palette: deep cobalt-blue (#0a0aff range) + neon red/orange accents
 * (#ff2020–#ff6a00) across all sets, matching the Synth Sunset design tokens.
 */

// ─── Arc Covers ────────────────────────────────────────────────────────────────
// Portrait art (ratio ~0.56–0.75), one per learning arc.
// The cover content is thematically matched to its arc topic.
export const DEFAULT_ARC_COVERS: Record<number, string> = {
  1: '/images/arc-covers/0xAC001p.jpeg',  // Algorithms      – Romance Dawn OP poster
  2: '/images/arc-covers/0xAC002p.jpeg',  // Cybersecurity   – Shibuya Station noir infiltration
  3: '/images/arc-covers/0xAC003p.jpeg',  // Machine Learning – crimson temple / neural depth
  4: '/images/arc-covers/0xAC004p.jpeg',  // Networks        – concentric-ring swordsman
  5: '/images/arc-covers/0xAC005p.jpeg',  // Data Structures – Berserk dark rider eclipse
  6: '/images/arc-covers/0xAC006p.jpeg',  // Competitive     – Miles Morales rain charge
  7: '/images/arc-covers/0xAC007p.jpeg',  // Mathematics     – silhouette / red flower field
  8: '/images/arc-covers/0xAC008p.jpeg',  // Probability     – Laila Starr comic cover
  9: '/images/arc-covers/0xAC009p.jpeg',  // Initiation      – masked figure gold cross
};

export const getArcCover = (arcId: number): string =>
  DEFAULT_ARC_COVERS[arcId] || DEFAULT_ARC_COVERS[1];

// ─── Episode Thumbnails ────────────────────────────────────────────────────────
// Portrait art assigned per episode ID.  8 episodes per arc, sequential blocks.
// Fallback: 0xEP068p (neutral portrait, fits any arc).
export const getEpisodeImage = (epId: string): string => {
  const ep: Record<string, string> = {
    // Arc 1 — Algorithms (EP001–EP008)
    'S1E1_A1': '/images/episodes/0xEP001p.jpeg',
    'S1E2_A1': '/images/episodes/0xEP002p.jpeg',
    'S1E3_A1': '/images/episodes/0xEP003p.jpeg',
    'S1E4_A1': '/images/episodes/0xEP004p.jpeg',
    'S1E5_A1': '/images/episodes/0xEP005p.jpeg',
    'S1E6_A1': '/images/episodes/0xEP006p.jpeg',
    'S1E7_A1': '/images/episodes/0xEP007p.jpeg',
    'S1E8_A1': '/images/episodes/0xEP008p.jpeg',

    // Arc 2 — Cybersecurity (EP009–EP016)
    'S1E1_A2': '/images/episodes/0xEP009p.jpeg',
    'S1E2_A2': '/images/episodes/0xEP010p.jpeg',
    'S1E3_A2': '/images/episodes/0xEP011p.jpeg',
    'S1E4_A2': '/images/episodes/0xEP012p.jpeg',
    'S1E5_A2': '/images/episodes/0xEP013p.jpeg',
    'S1E6_A2': '/images/episodes/0xEP014p.jpeg',
    'S1E7_A2': '/images/episodes/0xEP015p.jpeg',
    'S1E8_A2': '/images/episodes/0xEP016p.jpeg',

    // Arc 3 — Machine Learning (EP017–EP024)
    'S1E1_A3': '/images/episodes/0xEP017p.jpeg',
    'S1E2_A3': '/images/episodes/0xEP018p.jpeg',
    'S1E3_A3': '/images/episodes/0xEP019p.jpeg',
    'S1E4_A3': '/images/episodes/0xEP020p.jpeg',
    'S1E5_A3': '/images/episodes/0xEP021p.jpeg',
    'S1E6_A3': '/images/episodes/0xEP022p.jpeg',
    'S1E7_A3': '/images/episodes/0xEP023p.jpeg',
    'S1E8_A3': '/images/episodes/0xEP024p.jpeg',
    // Legacy ML episode IDs
    'S1E1': '/images/episodes/0xEP063p.jpeg',
    'S1E2': '/images/episodes/0xEP064p.jpeg',
    'S1E3': '/images/episodes/0xEP065p.jpeg',
    'S2E1': '/images/episodes/0xEP066p.jpeg',
    'S2E2': '/images/episodes/0xEP067p.jpeg',
    'S2E3': '/images/episodes/0xEP068p.jpeg',

    // Arc 4 — Networks (EP025–EP032)
    'S1E1_A4': '/images/episodes/0xEP025p.jpeg',
    'S1E2_A4': '/images/episodes/0xEP026p.jpeg',
    'S1E3_A4': '/images/episodes/0xEP027p.jpeg',
    'S1E4_A4': '/images/episodes/0xEP028p.jpeg',
    'S1E5_A4': '/images/episodes/0xEP029p.jpeg',
    'S1E6_A4': '/images/episodes/0xEP030p.jpeg',
    'S1E7_A4': '/images/episodes/0xEP031p.jpeg',
    'S1E8_A4': '/images/episodes/0xEP032p.jpeg',

    // Arc 5 — Data Structures (EP033–EP040)
    'S1E1_A5': '/images/episodes/0xEP033p.jpeg',
    'S1E2_A5': '/images/episodes/0xEP034p.jpeg',
    'S1E3_A5': '/images/episodes/0xEP035p.jpeg',
    'S1E4_A5': '/images/episodes/0xEP036p.jpeg',
    'S1E5_A5': '/images/episodes/0xEP037p.jpeg',
    'S1E6_A5': '/images/episodes/0xEP038p.jpeg',
    'S1E7_A5': '/images/episodes/0xEP039p.jpeg',
    'S1E8_A5': '/images/episodes/0xEP040p.jpeg',

    // Arc 6 — Competitive Programming (EP041–EP048)
    'S1E1_A6': '/images/episodes/0xEP041p.jpeg',
    'S1E2_A6': '/images/episodes/0xEP042p.jpeg',
    'S1E3_A6': '/images/episodes/0xEP043p.jpeg',
    'S1E4_A6': '/images/episodes/0xEP044p.jpeg',
    'S1E5_A6': '/images/episodes/0xEP045p.jpeg',
    'S1E6_A6': '/images/episodes/0xEP046p.jpeg',
    'S1E7_A6': '/images/episodes/0xEP047p.jpeg',
    'S1E8_A6': '/images/episodes/0xEP048p.jpeg',

    // Arc 7 — Mathematics (EP049–EP056)
    'S1E1_A7': '/images/episodes/0xEP049p.jpeg',
    'S1E2_A7': '/images/episodes/0xEP050p.jpeg',
    'S1E3_A7': '/images/episodes/0xEP051p.jpeg',
    'S1E4_A7': '/images/episodes/0xEP052p.jpeg',
    'S1E5_A7': '/images/episodes/0xEP053p.jpeg',
    'S1E6_A7': '/images/episodes/0xEP054p.jpeg',
    'S1E7_A7': '/images/episodes/0xEP055p.jpeg',
    'S1E8_A7': '/images/episodes/0xEP056p.jpeg',

    // Arc 8 — Probability (EP057–EP064)
    'S1E1_A8': '/images/episodes/0xEP057p.jpeg',
    'S1E2_A8': '/images/episodes/0xEP058p.jpeg',
    'S1E3_A8': '/images/episodes/0xEP059p.jpeg',
    'S1E4_A8': '/images/episodes/0xEP060p.jpeg',
    'S1E5_A8': '/images/episodes/0xEP061p.jpeg',
    'S1E6_A8': '/images/episodes/0xEP062p.jpeg',
    'S1E7_A8': '/images/episodes/0xEP063p.jpeg',
    'S1E8_A8': '/images/episodes/0xEP064p.jpeg',

    // Arc 9 — Initiation / Programming Basics (EP069–EP075 + tall variants)
    'S1E1_A9': '/images/episodes/0xEP069p.jpeg',
    'S1E2_A9': '/images/episodes/0xEP070p.jpeg',
    'S1E3_A9': '/images/episodes/0xEP071p.jpeg',
    'S1E4_A9': '/images/episodes/0xEP072p.jpeg',
    'S1E5_A9': '/images/episodes/0xEP073p.jpeg',
    'S1E6_A9': '/images/episodes/0xEP074p.jpeg',
    'S1E7_A9': '/images/episodes/0xEP075p.jpeg',
    'S1E8_A9': '/images/episodes/0xEP076t.jpeg',
  };
  return ep[epId] || '/images/episodes/0xEP068p.jpeg';
};

export const getEpisodeImageSafe = (epId: string): string =>
  getEpisodeImage(epId) || DEFAULT_ARC_COVERS[1];

// ─── UI Backgrounds ─────────────────────────────────────────────────────────
// Wide landscape images (ratio 1.5–2.4), used as full-bleed page backgrounds.
// All share the cobalt/neon palette for visual consistency.
export const BG_IMAGES = {
  heroDefault:   '/images/backgrounds/0xBG001w.jpeg',  // One Piece boat fire panorama (2.4:1)
  bountyBg:      '/images/backgrounds/0xBG002w.jpeg',  // JJK cobalt + orange action (1.78:1)
  leaderboardBg: '/images/backgrounds/0xBG003w.jpeg',  // fire silhouette spread arms (1.78:1)
  profileBg:     '/images/backgrounds/0xBG004w.jpeg',  // three-face close-up study (1.78:1)
  seriesBg:      '/images/backgrounds/0xBG005w.jpeg',  // black/pink rooftop fight (1.5:1)
};

// ─── Avatars ─────────────────────────────────────────────────────────────────
// Square / near-square (ratio 0.85–1.2) profile picture options.
// Split into two sets: the blue-neon "bunny" series (AV001–AV005) and
// graphic anime poster art (AV006–AV023).
export const AVATAR_IMAGES: Record<string, string> = {
  // Blue-neon bunny series (deep cobalt + neon red/orange, painterly)
  bunny_dark:    '/images/avatars/0xAV001s.jpeg',  // dark bunny with red glowing eyes
  bunny_walk:    '/images/avatars/0xAV002s.jpeg',  // bunny walks rabbit on leash, night street
  bunny_read:    '/images/avatars/0xAV003s.jpeg',  // bunny reading on laundry machine
  bunny_run:     '/images/avatars/0xAV004s.jpeg',  // bunny sprinting through neon city flowers
  bunny_rain:    '/images/avatars/0xAV005s.jpeg',  // bunny at rainy corner, neon rabbits
  // Graphic anime poster art
  starboy_yuji:  '/images/avatars/0xAV006s.jpeg',  // STARBOY – JJK Yuji blue/red
  starboy_gojo:  '/images/avatars/0xAV007s.jpeg',  // STARBOY – Gojo blindfold blue/yellow
  berserk_guts:  '/images/avatars/0xAV008s.jpeg',  // Berserk Guts + Beast black/red
  stairwell:     '/images/avatars/0xAV009s.jpeg',  // character stairwell teal/pink
  av010:         '/images/avatars/0xAV010s.jpeg',
  av011:         '/images/avatars/0xAV011s.jpeg',
  av012:         '/images/avatars/0xAV012s.jpeg',
  av013:         '/images/avatars/0xAV013s.jpeg',
  av014:         '/images/avatars/0xAV014s.jpeg',
  av015:         '/images/avatars/0xAV015s.jpeg',
  av016:         '/images/avatars/0xAV016s.jpeg',
  av017:         '/images/avatars/0xAV017s.jpeg',
  av018:         '/images/avatars/0xAV018s.jpeg',
  av019:         '/images/avatars/0xAV019s.jpeg',
  av020:         '/images/avatars/0xAV020s.jpeg',
  av021:         '/images/avatars/0xAV021s.jpeg',
  av022:         '/images/avatars/0xAV022s.jpeg',  // demon eye face halftone
  av023:         '/images/avatars/0xAV023s.jpeg',
};

// Kept for backward-compat with AvatarSelectorModal + ProfilePage
export const HERO_IMAGES = {
  luffy:        '/avatar/Monkey D Luffy (1).jpeg',
  zoro:         '/avatar/Roronoa Zoro.jpeg',
  sanji:        '/avatar/Sanji (1).jpeg',
  nami:         '/avatar/Nami_.jpeg',
  brook:        '/avatar/Brook.jpeg',
  franky:       '/avatar/Franky.jpeg',
  usopp:        '/avatar/Usopp.jpeg',
  doflamingo:   '/avatar/Doflamingo.jpeg',
  itachi:       '/avatar/Itachi.jpeg',
  ichigo:       '/avatar/Ichigo Kurosaki.jpeg',
  saitama:      '/avatar/saitama.jpeg',
  dandadan:     '/avatar/Dandadan.jpeg',
  sakura:       '/avatar/sakuraharuno.jpeg',
  kizaru:       '/avatar/one piece_ borsalino kizaru.jpeg',
  okkarun:      '/avatar/˙⊹ ੈ✰┆𝑶𝒌𝒂𝒓𝒖𝒏.jpeg',
  yuta:         '/avatar/˙⊹ ੈ✰┆𝒚𝒖𝒕𝒂 𝒐𝒌𝒌𝒐𝒕𝒔𝒖.jpeg',
};
