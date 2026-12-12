// Hand-drawn inline SVG art: the keeper, eight drowned enemies, and card motifs.
// No image files and no emoji — every figure is shapes, gradients and glow.

const DEFS = `
<defs>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffd98a" stop-opacity=".95"/>
    <stop offset="45%" stop-color="#ff9a35" stop-opacity=".55"/>
    <stop offset="100%" stop-color="#ff7a2f" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2e5a63"/><stop offset="100%" stop-color="#10262e"/>
  </linearGradient>
  <linearGradient id="drowned" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#4a7d84"/><stop offset="100%" stop-color="#16323b"/>
  </linearGradient>
  <linearGradient id="rust" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#9a6a3a"/><stop offset="100%" stop-color="#4a2c14"/>
  </linearGradient>
  <linearGradient id="ash" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#6b6259"/><stop offset="100%" stop-color="#2c2620"/>
  </linearGradient>
</defs>`;

function eyes(x1, x2, y, color = "#ffd166", r = 3.4) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;
}

export function keeperSvg() {
  return `<svg class="figure" viewBox="0 0 160 220" role="img" aria-label="The lantern-keeper">${DEFS}
    <ellipse cx="118" cy="118" rx="52" ry="52" fill="url(#glow)"/>
    <path d="M80 26 L46 96 L38 204 Q80 218 122 204 L114 96 Z" fill="url(#cloak)" stroke="#d9a441" stroke-width="2"/>
    <path d="M80 26 Q52 52 58 84 Q80 98 102 84 Q108 52 80 26Z" fill="#17343d" stroke="#d9a441" stroke-width="2"/>
    ${eyes(70, 90, 66, "#ffe3ae", 3.2)}
    <path d="M62 120 Q96 132 112 112" fill="none" stroke="#d9a441" stroke-width="7" stroke-linecap="round"/>
    <path d="M118 78 v14" stroke="#8a6425" stroke-width="4"/>
    <path d="M104 92 h28 l4 8 v34 l-4 8 h-28 l-4-8 v-34z" fill="rgba(255,190,90,.28)" stroke="#d9a441" stroke-width="3"/>
    <circle cx="118" cy="117" r="11" fill="#ffb056"/>
    <path d="M118 100 c7 9 7 16 0 23 c-7-7-7-14 0-23z" fill="#ffd166"/>
    <path d="M52 204 q10-10 20 0 q10-10 20 0 q10-10 20 0" fill="none" stroke="#39c2b0" stroke-width="3" opacity=".7"/>
  </svg>`;
}

const ENEMY_ART = {
  acolyte: `<path d="M80 34 L48 100 L42 198 Q80 210 118 198 L112 100Z" fill="url(#drowned)" stroke="#39c2b0" stroke-width="2"/>
    <circle cx="80" cy="58" r="24" fill="#cfe4d8"/><path d="M56 52 Q80 26 104 52 L100 38 Q80 22 60 38Z" fill="#17343d"/>
    ${eyes(71, 89, 58, "#12303a", 3)}<path d="M70 74 q10 6 20 0" stroke="#12303a" fill="none" stroke-width="2.5"/>
    <path d="M112 104 q26 8 22 34" fill="none" stroke="#8a6425" stroke-width="6"/>
    <path d="M122 138 h24 l5 20 h-34z" fill="url(#rust)" stroke="#d9a441" stroke-width="2"/><circle cx="134" cy="166" r="5" fill="#d9a441"/>`,
  thief: `<path d="M78 40 L44 108 L52 196 L104 196 L116 104Z" fill="#33231a" stroke="#ff9a35" stroke-width="2"/>
    <circle cx="79" cy="62" r="23" fill="#e8c39a"/><path d="M54 58 Q79 30 106 56 L104 42 Q79 24 56 44Z" fill="#241708"/>
    ${eyes(70, 88, 62, "#241708", 3.2)}<path d="M68 78 q12-6 23 1" stroke="#241708" fill="none" stroke-width="2.5"/>
    <path d="M44 118 L14 142" stroke="#cfd8dc" stroke-width="6" stroke-linecap="round"/>
    <rect x="112" y="104" width="12" height="42" rx="4" fill="#f7ecd2"/><path d="M118 84 c8 10 8 16 0 24 c-8-8-8-14 0-24z" fill="#ffb056"/>`,
  knight: `<path d="M80 30 L42 92 L48 200 L112 200 L118 92Z" fill="url(#rust)" stroke="#d9a441" stroke-width="2"/>
    <path d="M54 34 h52 v44 q-26 18-52 0z" fill="#7a5a34" stroke="#d9a441" stroke-width="2"/>
    <path d="M62 56 h36" stroke="#0b1d24" stroke-width="7" stroke-linecap="round"/>${eyes(70, 90, 56, "#9fe8dc", 2.6)}
    <path d="M80 30 q4-22 26-26 q-8 14-6 28" fill="#39c2b0"/>
    <path d="M118 96 L146 60" stroke="#cfd8dc" stroke-width="7" stroke-linecap="round"/>
    <path d="M22 104 h34 v52 q-17 14-34 0z" fill="#274b63" stroke="#8fd0ff" stroke-width="2.5"/>`,
  wraith: `<path d="M80 26 Q44 60 50 120 L40 196 L62 178 L80 198 L98 178 L120 196 L110 120 Q116 60 80 26Z" fill="rgba(154,123,255,.35)" stroke="#b7a3ff" stroke-width="2.5"/>
    <ellipse cx="80" cy="66" rx="25" ry="30" fill="#e6ddff"/>${eyes(70, 90, 62, "#2d1b5e", 4)}
    <ellipse cx="80" cy="84" rx="7" ry="11" fill="#2d1b5e"/>
    <path d="M116 110 h30 l6 26 h-42z" fill="url(#rust)" stroke="#d9a441" stroke-width="2"/><circle cx="131" cy="144" r="5" fill="#ffd166"/>`,
  hound: `<ellipse cx="82" cy="128" rx="56" ry="38" fill="url(#drowned)" stroke="#39c2b0" stroke-width="2"/>
    <circle cx="132" cy="100" r="27" fill="#3d6a72" stroke="#39c2b0" stroke-width="2"/>
    <path d="M116 80 l-8-24 20 12zM142 78 l6-24 12 20z" fill="#274b52"/>
    ${eyes(126, 144, 96, "#ffd166", 3.4)}<path d="M146 112 l18 8-18 8z" fill="#cfe4d8"/>
    <path d="M138 120 l4 10 5-9 5 9 4-10" fill="none" stroke="#fff" stroke-width="2.5"/>
    <path d="M48 158 v38M104 158 v38" stroke="#274b52" stroke-width="11" stroke-linecap="round"/>
    <path d="M28 116 q-22-16-12-38" fill="none" stroke="#39c2b0" stroke-width="7" stroke-linecap="round"/>
    <circle cx="82" cy="126" r="10" fill="none" stroke="#d9a441" stroke-width="3"/>`,
  oracle: `<path d="M80 24 L44 104 L38 202 Q80 214 122 202 L116 104Z" fill="#24365e" stroke="#9a7bff" stroke-width="2"/>
    <circle cx="80" cy="56" r="24" fill="#d9c8ff"/><path d="M54 50 Q80 20 106 50 L112 30 Q80 8 48 30Z" fill="#171f3d"/>
    ${eyes(70, 90, 56, "#171f3d", 3.2)}<circle cx="80" cy="40" r="5" fill="#39c2b0"/>
    <circle cx="122" cy="122" r="24" fill="rgba(57,194,176,.35)" stroke="#9fe8dc" stroke-width="2.5"/>
    <path d="M106 122 q16-14 32 0 q-16 14-32 0z" fill="none" stroke="#e6ddff" stroke-width="2"/>${eyes(122, 122, 122, "#fff", 4)}
    <path d="M48 140 q32 16 64 0" fill="none" stroke="#39c2b0" stroke-width="4"/>`,
  colossus: `<path d="M80 18 L34 74 L28 204 L132 204 L126 74Z" fill="url(#ash)" stroke="#ff8a3d" stroke-width="2.5"/>
    <rect x="54" y="26" width="52" height="42" rx="10" fill="#3a332c" stroke="#ff8a3d" stroke-width="2"/>
    ${eyes(68, 92, 46, "#ffb056", 4.4)}<path d="M64 60 h32" stroke="#ff7a2f" stroke-width="4"/>
    <circle cx="80" cy="122" r="27" fill="#241108" stroke="#ff8a3d" stroke-width="3"/>
    <path d="M80 100 c14 16 14 30 0 44 c-14-14-14-28 0-44z" fill="#ff9a35"/>
    <path d="M30 92 L6 150M130 92 L154 150" stroke="#4a4038" stroke-width="20" stroke-linecap="round"/>
    <path d="M48 88 l14 18M112 88 l-12 20M58 168 l16-12" stroke="#ff7a2f" stroke-width="3" opacity=".8"/>`,
  boss: `<ellipse cx="80" cy="104" rx="74" ry="86" fill="url(#glow)" opacity=".55"/>
    <path d="M80 12 L36 92 L30 206 Q80 220 130 206 L124 92Z" fill="#0d2432" stroke="#d9a441" stroke-width="3"/>
    <path d="M80 12 Q48 42 54 78 Q80 94 106 78 Q112 42 80 12Z" fill="#07151c" stroke="#d9a441" stroke-width="2"/>
    ${eyes(68, 92, 58, "#ff7a2f", 4.2)}
    <path d="M58 34 l10-20 12 16 12-16 10 20" fill="none" stroke="#d9a441" stroke-width="4"/>
    <path d="M40 130 Q80 152 120 130" fill="none" stroke="#39c2b0" stroke-width="5"/>
    <rect x="66" y="118" width="28" height="42" rx="6" fill="rgba(20,60,70,.8)" stroke="#39c2b0" stroke-width="2.5"/>
    <path d="M80 128 c8 10 8 17 0 25 c-8-8-8-15 0-25z" fill="#39c2b0"/>`,
};

export function enemySvg(art) {
  return `<svg class="figure" viewBox="0 0 160 220" role="img">${DEFS}${ENEMY_ART[art] ?? ENEMY_ART.acolyte}
    <path d="M28 206 q12-10 24 0 q12-10 24 0 q12-10 24 0 q12-10 24 0" fill="none" stroke="#39c2b0" stroke-width="3" opacity=".65"/>
  </svg>`;
}

const CARD_ART = {
  flame: `<path d="M43 8 c16 20 16 36 0 52 c-16-16-16-32 0-52z" fill="#ffd166"/><path d="M43 30 c8 10 8 18 0 27 c-8-9-8-17 0-27z" fill="#ff7a2f"/>`,
  shield: `<path d="M43 6 l30 10 v24 q0 24-30 34 q-30-10-30-34 V16z" fill="#9fe8dc" stroke="#0b3d4a" stroke-width="3"/><path d="M43 14 v50" stroke="#0b3d4a" stroke-width="3"/>`,
  wick: `<rect x="36" y="30" width="14" height="38" rx="4" fill="#f7ecd2"/><path d="M43 6 c9 11 9 18 0 26 c-9-8-9-15 0-26z" fill="#ffb056"/>`,
  lantern: `<path d="M28 14 h30 l5 8 v36 l-5 8 H28 l-5-8 V22z" fill="rgba(255,220,150,.35)" stroke="#ffd98a" stroke-width="3"/><circle cx="43" cy="40" r="12" fill="#ffb056"/><path d="M43 24 c7 9 7 15 0 22 c-7-7-7-13 0-22z" fill="#ffd166"/>`,
  wave: `<path d="M4 44 Q22 22 40 44 T76 44" fill="none" stroke="#c8f4ff" stroke-width="7" stroke-linecap="round"/><path d="M4 60 Q22 40 40 60 T76 60" fill="none" stroke="#57c8dd" stroke-width="6" stroke-linecap="round"/>`,
  steam: `<path d="M24 66 q-12-18 0-32 q12-14 2-26M48 66 q-12-18 0-32 q12-14 2-26M68 66 q-10-16 0-28" fill="none" stroke="#e8f6f2" stroke-width="6" stroke-linecap="round"/>`,
  dart: `<path d="M12 62 L62 16" stroke="#ffd98a" stroke-width="6" stroke-linecap="round"/><path d="M62 16 l-18 2 8 14z" fill="#ff7a2f"/><path d="M18 56 l-8 12 14-4z" fill="#c64b12"/>`,
  bell: `<path d="M24 56 q0-34 19-40 q19 6 19 40z" fill="#d9a441" stroke="#7a4a16" stroke-width="3"/><rect x="16" y="54" width="54" height="8" rx="4" fill="#8a6425"/><circle cx="43" cy="70" r="6" fill="#ffd166"/>`,
  oil: `<path d="M43 6 q26 30 26 46 a26 20 0 1 1-52 0 q0-16 26-46z" fill="#2a2118" stroke="#ffb056" stroke-width="3"/><ellipse cx="34" cy="48" rx="7" ry="12" fill="#6d4fc2" opacity=".8"/>`,
  wall: `<rect x="10" y="18" width="66" height="48" fill="#8a7a5c" stroke="#4a3a22" stroke-width="3"/><path d="M10 34 h66M10 50 h66M32 18 v16M54 34 v16M32 50 v16" stroke="#4a3a22" stroke-width="3"/>`,
  twin: `<path d="M28 14 c13 17 13 30 0 44 c-13-14-13-27 0-44z" fill="#ffd166"/><path d="M58 14 c13 17 13 30 0 44 c-13-14-13-27 0-44z" fill="#ff9a35"/>`,
  gate: `<path d="M14 8 v60M30 8 v60M46 8 v60M62 8 v60M8 24 h70M8 52 h70" stroke="#c8f4ff" stroke-width="6"/>`,
  ash: `<circle cx="43" cy="38" r="24" fill="#b9c4bd"/><path d="M28 30 q15-14 30 0M26 48 q17 12 34 0" stroke="#5a6a62" fill="none" stroke-width="4"/>`,
  heart: `<path d="M43 68 C14 46 16 18 32 14 q11-2 11 10 q0-12 11-10 q16 4 11 24 q-4 16-22 30z" fill="#e84d4d" stroke="#7a1f1f" stroke-width="3"/><path d="M43 26 c7 9 7 15 0 22 c-7-7-7-13 0-22z" fill="#ffd166"/>`,
  undertow: `<path d="M8 22 Q28 6 46 22 T82 22" fill="none" stroke="#c8f4ff" stroke-width="7"/><path d="M43 34 v30M30 52 l13 14 13-14" fill="none" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>`,
  phial: `<path d="M36 8 h14 v16 l12 22 a20 18 0 1 1-38 0 l12-22z" fill="rgba(180,255,230,.4)" stroke="#9fe8dc" stroke-width="3"/><circle cx="40" cy="54" r="5" fill="#ffd166"/><circle cx="50" cy="62" r="4" fill="#ffb056"/>`,
  breath: `<path d="M8 30 h42 q14 0 12-12M8 48 h52 q14 0 12 12" fill="none" stroke="#e8f6f2" stroke-width="6" stroke-linecap="round"/>`,
  rain: `<path d="M18 12 l-8 24M40 8 l-8 28M62 12 l-8 24M28 44 l-8 24M52 42 l-8 26" stroke="#ffb056" stroke-width="6" stroke-linecap="round"/>`,
  vesper: `<path d="M43 6 l8 22 23 2-18 15 6 23-19-13-19 13 6-23L12 30l23-2z" fill="#ffd166" stroke="#8a6425" stroke-width="3"/>`,
  snuff: `<rect x="34" y="34" width="16" height="34" rx="4" fill="#f7ecd2"/><path d="M20 18 q23-14 46 0 l-6 16 q-17-9-34 0z" fill="#8a6425"/>`,
  oath: `<circle cx="43" cy="38" r="28" fill="none" stroke="#9fe8dc" stroke-width="5"/><path d="M43 16 q14 16 0 34 q-14-18 0-34z" fill="#57c8dd"/>`,
  pyre: `<path d="M14 66 L72 40M14 40 L72 66" stroke="#7a4a16" stroke-width="8" stroke-linecap="round"/><path d="M43 4 c16 20 16 34 0 48 c-16-14-16-28 0-48z" fill="#ff9a35"/>`,
  saint: `<circle cx="43" cy="26" r="16" fill="#f7ecd2"/><circle cx="43" cy="26" r="23" fill="none" stroke="#ffd166" stroke-width="4"/><path d="M20 72 q4-24 23-24 q19 0 23 24z" fill="#e6ddff"/>`,
  deluge: `<path d="M4 30 Q22 8 40 30 T76 30" fill="none" stroke="#c8f4ff" stroke-width="9"/><path d="M4 54 Q22 34 40 54 T76 54" fill="none" stroke="#57c8dd" stroke-width="8"/>`,
  dawn: `<circle cx="43" cy="48" r="19" fill="#ffd166"/><path d="M8 68 h70M16 30 l-8-10M43 20 V6M70 30 l8-10" stroke="#ffb056" stroke-width="5" stroke-linecap="round"/>`,
  lamp: `<path d="M28 12 h30 l5 9 v34 l-5 9 H28 l-5-9 V21z" fill="rgba(255,220,150,.3)" stroke="#ffd98a" stroke-width="3"/><path d="M43 24 l14 28 H29z" fill="#ff7a2f"/>`,
  choir: `<circle cx="24" cy="28" r="11" fill="#f7ecd2"/><circle cx="62" cy="28" r="11" fill="#f7ecd2"/><circle cx="43" cy="20" r="12" fill="#fff6dc"/><path d="M10 70 q6-24 20-24M56 46 q14 0 20 24M24 70 q4-26 19-26 q15 0 19 26" fill="#6d4fc2"/>`,
  vault: `<rect x="12" y="16" width="62" height="48" rx="8" fill="#274b63" stroke="#8fd0ff" stroke-width="3"/><circle cx="43" cy="40" r="13" fill="none" stroke="#ffd166" stroke-width="4"/><path d="M43 27 v26M30 40 h26" stroke="#ffd166" stroke-width="3"/>`,
};

export function cardArtSvg(art) {
  return `<svg viewBox="0 0 86 76" aria-hidden="true">${CARD_ART[art] ?? CARD_ART.flame}</svg>`;
}
