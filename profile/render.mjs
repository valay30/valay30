import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'config.json');
const dataPath = path.join(__dirname, 'data', 'github.json');
const cardsDir = path.join(__dirname, 'cards');

const FONT_400_PATH = path.join(
  rootDir,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',
);
const FONT_700_PATH = path.join(
  rootDir,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2',
);

const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
const font400Buf = await fs.readFile(FONT_400_PATH);
const font700Buf = await fs.readFile(FONT_700_PATH);

const siBySlug = new Map();
for (const value of Object.values(simpleIcons)) {
  if (value && typeof value === 'object' && value.slug && value.path) {
    siBySlug.set(value.slug, value);
  }
}

// Custom 24x24 line/simple icons for items not in simple-icons
const CUSTOM_ICONS = {
  blockchain: (color) => `
    <g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="12,2.5 18,6 18,12 12,15.5 6,12 6,6"/>
      <polyline points="6,6 12,9.5 18,6"/>
      <line x1="12" y1="9.5" x2="12" y2="15.5"/>
      <polygon points="6.5,14.5 10.5,16.8 10.5,20.5 6.5,22 2.5,20.5 2.5,16.8"/>
      <polygon points="17.5,14.5 21.5,16.8 21.5,20.5 17.5,22 13.5,20.5 13.5,16.8"/>
    </g>`,
  canva: (color) => `
    <g fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9.2"/>
      <path d="M15.4 8.7c-1.1-1-2.5-1.4-4-1.1-2.6.5-4.3 2.8-3.8 5.4.5 2.5 2.7 4.2 5.3 3.7 1.3-.2 2.4-.9 3.1-1.9"/>
      <circle cx="15.6" cy="12.2" r="0.9" fill="${color}" stroke="none"/>
    </g>`,
  linkedin: (color) => `
    <g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3.2"/>
      <line x1="8" y1="10.2" x2="8" y2="16.4"/>
      <circle cx="8" cy="7.4" r="0.8" fill="${color}" stroke="none"/>
      <path d="M12 16.4v-3.6c0-1.5 1-2.6 2.4-2.6s2.2 1 2.2 2.6v3.6"/>
      <line x1="12" y1="10.2" x2="12" y2="16.4"/>
    </g>`,
  email: (color) => `
    <g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.5"/>
      <polyline points="3.5,6.2 12,13 20.5,6.2"/>
    </g>`,
};

function renderIcon(slug, size, color) {
  const si = siBySlug.get(slug);
  if (si) {
    const scale = size / 24;
    return `<g transform="scale(${scale.toFixed(4)})"><path d="${si.path}" fill="${color}"/></g>`;
  }
  const custom = CUSTOM_ICONS[slug];
  if (custom) {
    const scale = size / 24;
    return `<g transform="scale(${scale.toFixed(4)})">${custom(color)}</g>`;
  }
  const scale = size / 24;
  return `<g transform="scale(${scale.toFixed(4)})" fill="none" stroke="${color}" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/></g>`;
}

// 5x7 pixel font for header name
const PIXEL_FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function shortHash(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 7);
}

// Deterministic PRNG for seeded graph layouts
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += ' ' + w;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function formatDateShort(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function formatDateFull(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

// Subset font cache per unique text+weight
async function buildFontFaceCss(chars, weights = [400, 700]) {
  const unique = [...new Set([...chars, ' ', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])].sort().join('');
  const parts = [];
  for (const w of weights) {
    const src = w === 700 ? font700Buf : font400Buf;
    const subset = await subsetFont(src, unique, { targetFormat: 'woff2' });
    const b64 = Buffer.from(subset).toString('base64');
    parts.push(
      `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2');}`,
    );
  }
  return parts.join('\n');
}

// Build base SVG document wrapper
async function wrapSvg({ width, height, title, css, body, chars, weights = [400, 700] }) {
  const fontCss = await buildFontFaceCss(chars, weights);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <style>
    ${fontCss}
    svg { font-family: 'JetBrains Mono', monospace; }
    text { font-family: 'JetBrains Mono', monospace; }
    ${css}
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  </style>
  ${body}
</svg>
`;
}

// Load fetched GitHub data or generate honest clearly-marked sample data
async function loadGitHubData() {
  try {
    const raw = await fs.readFile(dataPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && !parsed.isSample && parsed.stats && parsed.contributions) {
      return parsed;
    }
  } catch {
    // Fall through to sample data
  }

  const rng = mulberry32(302026);
  const end = new Date('2026-12-31T00:00:00Z');
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - 364);
  // Align start back to Sunday
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const days = [];
  const weeks = [];
  let cursor = new Date(start);
  let total = 0;

  while (cursor <= end) {
    const weekDays = [];
    for (let d = 0; d < 7; d++) {
      if (cursor > end) break;
      const iso = cursor.toISOString().slice(0, 10);
      const dayOfYear = Math.floor((cursor - start) / 86400000);
      // Create a natural sample streak window for visual preview
      let count = 0;
      if (dayOfYear >= 210 && dayOfYear <= 231) {
        count = 2 + Math.floor(rng() * 7);
      } else if (cursor.getTime() >= end.getTime() - 6 * 86400000) {
        count = 1 + Math.floor(rng() * 5);
      } else {
        const r = rng();
        if (r > 0.78) count = 5 + Math.floor(rng() * 8);
        else if (r > 0.58) count = 2 + Math.floor(rng() * 4);
        else if (r > 0.42) count = 1;
      }
      let level = 'NONE';
      if (count >= 8) level = 'FOURTH_QUARTILE';
      else if (count >= 5) level = 'THIRD_QUARTILE';
      else if (count >= 2) level = 'SECOND_QUARTILE';
      else if (count >= 1) level = 'FIRST_QUARTILE';

      const entry = { date: iso, contributionCount: count, contributionLevel: level };
      days.push(entry);
      weekDays.push(entry);
      total += count;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    if (weekDays.length) weeks.push({ contributionDays: weekDays });
  }

  return {
    isSample: true,
    username: config.username,
    stats: {
      commits: 412,
      prs: 28,
      issues: 14,
      stars: 19,
      repos: 24,
      followers: 12,
    },
    languages: [
      { name: 'TypeScript', percent: 34 },
      { name: 'JavaScript', percent: 29 },
      { name: 'CSS', percent: 14 },
      { name: 'HTML', percent: 11 },
      { name: 'Python', percent: 7 },
      { name: 'Other', percent: 5 },
    ],
    contributions: { total, weeks, days },
  };
}

function computeStreaks(days) {
  let longest = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;

  for (const d of days) {
    if (d.contributionCount > 0) {
      if (run === 0) runStart = d.date;
      run++;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = d.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
  }

  // Current streak ending at last active day (or today if today has 0)
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].contributionCount === 0) idx--;
  let current = 0;
  let currentEnd = idx >= 0 ? days[idx].date : null;
  let currentStart = currentEnd;
  while (idx >= 0 && days[idx].contributionCount > 0) {
    current++;
    currentStart = days[idx].date;
    idx--;
  }

  const longestDates = new Set();
  if (longestStart && longestEnd) {
    for (const d of days) {
      if (d.date >= longestStart && d.date <= longestEnd) longestDates.add(d.date);
    }
  }

  return {
    longest,
    longestStart,
    longestEnd,
    longestDates,
    current,
    currentStart,
    currentEnd,
  };
}

// Color interpolation helper for 7 portrait shades
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}
function lerpHex(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

// Build 7 shades for portrait so dark hair/glasses and skin read well in both modes
const PORTRAIT_SHADES = {
  light: [
    '#F5CCC6', // lightest skin highlight
    '#EE9A91', // light mid
    '#E8615C', // warm mid
    '#E1141A', // accent red
    '#B80E14', // deep red
    '#8A090E', // shadow / beard
    '#520508', // darkest hair / sunglasses
  ],
  dark: [
    '#4A0B0F', // deepest hair / sunglasses shadow
    '#6E0F14', // dark mid
    '#9A1218', // deep red
    '#C4151B', // mid red
    '#E1141A', // accent red
    '#FF5A5E', // skin mid-bright
    '#FF9A9C', // brightest skin highlight
  ],
};

// Process photo to 40x40 grid with background removed
async function buildPortraitGrid() {
  const photoFile = path.join(rootDir, config.photo);
  const rotated = await sharp(photoFile).rotate().toBuffer({ resolveWithObject: true });
  const w = rotated.info.width;
  const h = rotated.info.height;
  const crop = config.photoCrop ?? { x: 0.31, y: 0.23, size: 0.38 };
  const cropSize = Math.min(Math.round(w * crop.size), w, h);
  const left = Math.max(0, Math.min(w - cropSize, Math.round(w * crop.x)));
  const top = Math.max(0, Math.min(h - cropSize, Math.round(h * crop.y)));

  const gridSize = 40;
  const { data } = await sharp(rotated.data)
    .extract({ left, top, width: cropSize, height: cropSize })
    .resize(gridSize, gridSize, { fit: 'cover' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const isBgPixel = new Uint8Array(gridSize * gridSize);
  const lumArr = new Float32Array(gridSize * gridSize);

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const idx = y * gridSize + x;
      const i = idx * 3;
      lumArr[idx] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
  }

  // Flood fill from top/left/right edges stopping cleanly at hair, skin, and shirt
  const visited = new Uint8Array(gridSize * gridSize);
  const queue = [];

  function looksLikeBg(x, y) {
    const i = (y * gridSize + x) * 3;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = lumArr[y * gridSize + x];
    // Protect light-blue shirt
    if (b > r + 18 && lum > 110) return false;
    // Protect warm skin (face, ears, neck)
    if (r - b > 34 && r > g + 10) return false;
    // Protect dark hair (top/sides of head)
    if (lum < 58) return false;
    return true;
  }

  for (let x = 0; x < gridSize; x++) {
    const idx = x;
    if (!visited[idx] && looksLikeBg(x, 0)) {
      visited[idx] = 1;
      queue.push([x, 0]);
    }
  }
  for (let y = 0; y < gridSize - 5; y++) {
    for (const x of [0, gridSize - 1]) {
      const idx = y * gridSize + x;
      if (!visited[idx] && looksLikeBg(x, y)) {
        visited[idx] = 1;
        queue.push([x, y]);
      }
    }
  }

  while (queue.length > 0) {
    const [x, y] = queue.shift();
    const idx = y * gridSize + x;
    isBgPixel[idx] = 1;
    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ];
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize) continue;
      const nidx = ny * gridSize + nx;
      if (visited[nidx]) continue;
      // Don't flood upward into bottom shirt center
      if (ny >= gridSize - 4 && nx >= 4 && nx <= gridSize - 5) continue;
      if (looksLikeBg(nx, ny)) {
        visited[nidx] = 1;
        queue.push([nx, ny]);
      }
    }
  }

  // Keep only the main connected foreground component (head + shoulders), clearing stray background islands
  const comp = new Uint8Array(gridSize * gridSize);
  const q2 = [];
  const seedX = Math.floor(gridSize / 2);
  const seedY = Math.floor(gridSize * 0.52);
  const seedIdx = seedY * gridSize + seedX;
  isBgPixel[seedIdx] = 0;
  comp[seedIdx] = 1;
  q2.push([seedX, seedY]);
  while (q2.length > 0) {
    const [x, y] = q2.shift();
    for (const [nx, ny] of [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ]) {
      if (nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize) continue;
      const nidx = ny * gridSize + nx;
      if (!comp[nidx] && !isBgPixel[nidx]) {
        comp[nidx] = 1;
        q2.push([nx, ny]);
      }
    }
  }
  for (let i = 0; i < gridSize * gridSize; i++) {
    if (!comp[i]) isBgPixel[i] = 1;
  }

  // Also remove dark bark pixels protruding slightly on far left/right shoulder edges
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const idx = y * gridSize + x;
      if (isBgPixel[idx]) continue;
      const i = idx * 3;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const lum = lumArr[idx];
      const isShirt = b > r + 18 && lum > 110;
      const isSkin = r - b > 34 && r > g + 10;
      // Outside the head column range and above the shirt slope, trim dark bark touches
      if (!isShirt && !isSkin && (x < 7 || x > 32) && y > 18 && y < 38) {
        isBgPixel[idx] = 1;
      }
    }
  }

  // Compute min/max luminance of foreground pixels for high-contrast 7-shade quantization
  const fgLums = [];
  for (let i = 0; i < gridSize * gridSize; i++) {
    if (!isBgPixel[i]) fgLums.push(lumArr[i]);
  }
  fgLums.sort((a, b) => a - b);
  const pLow = fgLums[Math.floor(fgLums.length * 0.06)] ?? 20;
  const pHigh = fgLums[Math.floor(fgLums.length * 0.94)] ?? 220;
  const span = Math.max(1, pHigh - pLow);

  const grid = [];
  for (let y = 0; y < gridSize; y++) {
    const row = [];
    for (let x = 0; x < gridSize; x++) {
      const idx = y * gridSize + x;
      if (isBgPixel[idx]) {
        row.push(-1); // empty square
      } else {
        const norm = Math.max(0, Math.min(0.999, (lumArr[idx] - pLow) / span));
        const shade = Math.floor(norm * 7); // 0 = darkest, 6 = brightest
        row.push(shade);
      }
    }
    grid.push(row);
  }
  return grid;
}

function sampleBadgeSvg(x, y, t) {
  return `
  <g transform="translate(${x}, ${y})">
    <rect x="0" y="0" width="90" height="22" rx="6" fill="${t.squares[0]}" stroke="${t.border}" stroke-width="1"/>
    <rect x="8" y="8" width="6" height="6" rx="1.5" fill="${t.squares[3]}"/>
    <text x="20" y="15" font-size="9.5" font-weight="400" fill="${t.secondary}">Sample data</text>
  </g>`;
}

// ============================================================
// 1. HEADER CARD (1280 x 420)
// ============================================================
async function renderHeader(mode, portraitGrid) {
  const t = config.theme[mode];
  const shades = PORTRAIT_SHADES[mode];
  const W = 1280;
  const H = 420;

  // Left: 40x40 portrait grid
  const pCell = 7.2;
  const pGap = 1.6;
  const pPitch = pCell + pGap; // 8.8 * 40 - 1.6 = 350.4
  const pX = 36;
  const pY = 35;

  const portraitRects = [];
  for (let r = 0; r < 40; r++) {
    for (let c = 0; c < 40; c++) {
      const shadeIdx = portraitGrid[r][c];
      let fill;
      if (shadeIdx === -1) {
        fill = t.squares[0];
      } else {
        // Flip mapping between light and dark so portrait always reads as a face
        fill = mode === 'light' ? shades[6 - shadeIdx] : shades[shadeIdx];
      }
      const x = (pX + c * pPitch).toFixed(1);
      const y = (pY + r * pPitch).toFixed(1);
      // Group wave delays into 16 discrete classes for crisp SVG size & smooth ripple
      const band = Math.floor(((r + c) / 78) * 15);
      portraitRects.push(
        `<rect class="p p${band}" x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="1.8" fill="${fill}"/>`,
      );
    }
  }

  // Right: 5x7 pixel name on a contribution-graph grid
  const name = config.name.toUpperCase();
  const charCols = name.length * 6 - 1;
  const padX = 4;
  const padY = 2;
  const gCols = charCols + padX * 2; // 29 + 8 = 37
  const gRows = 7 + padY * 2; // 11
  const gCell = 18;
  const gGap = 3;
  const gPitch = gCell + gGap; // 21
  const gridW = gCols * gPitch - gGap;
  const gX = 432 + Math.floor((808 - gridW) / 2);
  const gY = 62;

  const nameSet = new Set();
  for (let ci = 0; ci < name.length; ci++) {
    const ch = name[ci];
    const glyph = PIXEL_FONT[ch] ?? PIXEL_FONT[' '];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (glyph[r][c] === '1') {
          nameSet.add(`${padY + r},${padX + ci * 6 + c}`);
        }
      }
    }
  }

  const rng = mulberry32(421337);
  const bgRects = [];
  const nameRects = [];
  for (let r = 0; r < gRows; r++) {
    for (let c = 0; c < gCols; c++) {
      const x = gX + c * gPitch;
      const y = gY + r * gPitch;
      const rnd = rng();
      const bgLevel = rnd > 0.85 ? 2 : rnd > 0.58 ? 1 : 0;
      const bgFill = t.squares[bgLevel];
      bgRects.push(
        `<rect x="${x}" y="${y}" width="${gCell}" height="${gCell}" rx="4" fill="${bgFill}"/>`,
      );
      if (nameSet.has(`${r},${c}`)) {
        const colClass = Math.floor((c / gCols) * 16);
        nameRects.push(
          `<rect class="nm nm${colClass}" x="${x}" y="${y}" width="${gCell}" height="${gCell}" rx="4" fill="${t.squares[mode === 'light' ? 3 : 4]}"/>`,
        );
      }
    }
  }

  const portraitCss = Array.from({ length: 16 }, (_, i) => {
    const start = (i * 1.1).toFixed(1);
    const mid = (i * 1.1 + 4.5).toFixed(1);
    return `
      @keyframes pop${i} {
        0%, ${start}% { opacity: 0.1; transform: scale(0.5); }
        ${mid}%, 88% { opacity: 1; transform: scale(1); }
        94%, 100% { opacity: 0.1; transform: scale(0.5); }
      }
      .p${i} { transform-box: fill-box; transform-origin: center; animation: pop${i} 12s ease-in-out infinite; }
    `;
  }).join('\n');

  const nameCss = Array.from({ length: 16 }, (_, i) => {
    const s = (8 + i * 1.2).toFixed(1);
    const e = (12 + i * 1.2).toFixed(1);
    return `
      @keyframes nm${i} {
        0%, ${s}% { opacity: 0; transform: scale(0.6); }
        ${e}%, 88% { opacity: 1; transform: scale(1); }
        94%, 100% { opacity: 0; transform: scale(0.6); }
      }
      .nm${i} { transform-box: fill-box; transform-origin: center; animation: nm${i} 12s cubic-bezier(.2,.8,.2,1) infinite; }
    `;
  }).join('\n');

  const sweepColor = mode === 'light' ? '#FFFFFF' : '#FFE3E3';
  const css = `
    ${portraitCss}
    ${nameCss}
    @keyframes sweep {
      0%, 34% { transform: translateX(-220px); opacity: 0; }
      38% { opacity: 0.34; }
      52% { opacity: 0.34; }
      58%, 100% { transform: translateX(${gridW + 220}px); opacity: 0; }
    }
    .sweep { opacity: 0; animation: sweep 12s ease-in-out infinite; }
    @keyframes metaIn {
      0%, 24% { opacity: 0; transform: translateY(6px); }
      32%, 88% { opacity: 1; transform: translateY(0); }
      94%, 100% { opacity: 0; transform: translateY(6px); }
    }
    .meta { animation: metaIn 12s ease-out infinite; }
  `;

  const gridH = gRows * gPitch - gGap;
  const clipId = `name-grid-clip-${mode}`;
  const gradId = `sweep-grad-${mode}`;

  const body = `
    <defs>
      <clipPath id="${clipId}">
        <rect x="${gX}" y="${gY}" width="${gridW}" height="${gridH}" rx="8"/>
      </clipPath>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${sweepColor}" stop-opacity="0"/>
        <stop offset="50%" stop-color="${sweepColor}" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="${sweepColor}" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="${pX - 10}" y="${pY - 10}" width="${(350.4 + 20).toFixed(1)}" height="${(350.4 + 20).toFixed(1)}" rx="14" fill="none" stroke="${t.border}" stroke-width="1"/>

    <g>${portraitRects.join('')}</g>

    <g>${bgRects.join('')}</g>
    <g>${nameRects.join('')}</g>
    <g clip-path="url(#${clipId})">
      <rect class="sweep" x="${gX}" y="${gY - 10}" width="180" height="${gridH + 20}" fill="url(#${gradId})" transform="skewX(-18)"/>
    </g>

    <g class="meta">
      <rect x="${gX}" y="${gY + gridH + 34}" width="10" height="10" rx="2.5" fill="${t.squares[3]}"/>
      <text x="${gX + 20}" y="${gY + gridH + 44}" font-size="22" font-weight="700" fill="${t.text}">${esc(config.role)}</text>

      <text x="${gX}" y="${gY + gridH + 78}" font-size="16" font-weight="400" fill="${t.secondary}">${esc(config.location)}  ·  @${esc(config.username)}</text>

      <g transform="translate(${gX + gridW - 102}, ${gY + gridH + 63})">
        ${t.squares
          .map(
            (c, i) => `<rect x="${i * 20}" y="0" width="14" height="14" rx="3" fill="${c}"/>`,
          )
          .join('')}
      </g>
    </g>
  `;

  const chars = `${config.role}${config.location}@${config.username}·`;
  return wrapSvg({
    width: W,
    height: H,
    title: `${config.name} — ${config.role}, ${config.location}`,
    css,
    body,
    chars,
  });
}

// ============================================================
// 2. ABOUT CARD (1280 x 268) — git log --graph
// ============================================================
async function renderAbout(mode) {
  const t = config.theme[mode];
  const W = 1280;
  const H = 268;
  const items = config.about;
  const lineStartY = 104;
  const rowStep = 56;
  const lineEndY = lineStartY + (items.length - 1) * rowStep;
  const lineLen = lineEndY - lineStartY;

  const rowsSvg = items
    .map((item, i) => {
      const y = lineStartY + i * rowStep;
      const hash = shortHash(item.message);
      const isHead = i === 0;
      const nodeColor = isHead ? t.squares[4] : t.squares[Math.max(1, 3 - i)];
      const headTag = isHead
        ? `<tspan dx="10" fill="${t.squares[3]}" font-weight="700">(HEAD -&gt; main)</tspan>`
        : '';
      return `
      <g class="row row${i}">
        <rect x="44" y="${y - 7}" width="14" height="14" rx="3.5" fill="${nodeColor}"/>
        <text x="80" y="${y + 5}" font-size="16" font-weight="700" fill="${t.squares[3]}">${esc(hash)}</text>
        <text x="170" y="${y + 5}" font-size="16" font-weight="400" fill="${t.text}">${esc(item.message)}${headTag}</text>
        <text x="${W - 44}" y="${y + 5}" font-size="14" font-weight="400" fill="${t.secondary}" text-anchor="end">${esc(item.date)}</text>
      </g>`;
    })
    .join('\n');

  const css = `
    @keyframes drawLine {
      0%, 4% { stroke-dashoffset: ${lineLen}; }
      26%, 88% { stroke-dashoffset: 0; }
      94%, 100% { stroke-dashoffset: ${lineLen}; }
    }
    .branch {
      stroke-dasharray: ${lineLen};
      stroke-dashoffset: 0;
      animation: drawLine 12s ease-in-out infinite;
    }
    ${items
      .map((_, i) => {
        const s = (4 + i * 7).toFixed(1);
        const e = (10 + i * 7).toFixed(1);
        return `
        @keyframes rIn${i} {
          0%, ${s}% { opacity: 0; transform: translateX(-12px); }
          ${e}%, 88% { opacity: 1; transform: translateX(0); }
          94%, 100% { opacity: 0; transform: translateX(-12px); }
        }
        .row${i} { animation: rIn${i} 12s ease-out infinite; }
      `;
      })
      .join('\n')}
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="44" y="34" width="12" height="12" rx="3" fill="${t.squares[3]}"/>
    <text x="66" y="45" font-size="15" font-weight="700" fill="${t.secondary}">git log --graph --oneline</text>
    <text x="${W - 44}" y="45" font-size="13" font-weight="400" fill="${t.secondary}" text-anchor="end">${items.length} commits</text>
    <line x1="40" y1="64" x2="${W - 40}" y2="64" stroke="${t.border}" stroke-width="1"/>

    <line class="branch" x1="51" y1="${lineStartY}" x2="51" y2="${lineEndY}" stroke="${t.squares[2]}" stroke-width="3" stroke-linecap="round"/>
    ${rowsSvg}
  `;

  const allText =
    'git log --graph --oneline commits (HEAD -> main) ' +
    items.map((x) => `${shortHash(x.message)} ${x.message} ${x.date}`).join(' ');
  return wrapSvg({
    width: W,
    height: H,
    title: 'About — git log',
    css,
    body,
    chars: allText,
  });
}

// ============================================================
// 3. STACK CARD (1280 x 320) — 8 tiles per row
// ============================================================
async function renderStack(mode) {
  const t = config.theme[mode];
  const W = 1280;
  const H = 320;
  const cols = 8;
  const tileW = 136;
  const tileH = 100;
  const gap = 14;
  const padX = (W - (cols * tileW + (cols - 1) * gap)) / 2; // 47
  const startY = 82;

  const tilesSvg = config.stack
    .map((item, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = padX + c * (tileW + gap);
      const y = startY + r * (tileH + gap);
      const accent = t.squares[mode === 'light' ? 3 : 4];
      const cx = x + tileW / 2;
      const iconY = y + 20;
      return `
      <g class="tile tile${i}">
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="12" fill="${t.squares[0]}" stroke="${t.border}" stroke-width="1"/>
        <g transform="translate(${(cx - 17).toFixed(1)}, ${iconY})">
          ${renderIcon(item.icon, 34, i % 3 === 0 ? accent : t.text)}
        </g>
        <text x="${cx}" y="${y + 82}" font-size="13" font-weight="700" fill="${t.text}" text-anchor="middle">${esc(item.name)}</text>
      </g>`;
    })
    .join('\n');

  const css = config.stack
    .map((_, i) => {
      const s = (i * 1.4).toFixed(1);
      const e = (i * 1.4 + 5.5).toFixed(1);
      return `
      @keyframes flip${i} {
        0%, ${s}% { opacity: 0; transform: scaleX(0.08); }
        ${e}%, 88% { opacity: 1; transform: scaleX(1); }
        94%, 100% { opacity: 0; transform: scaleX(0.08); }
      }
      .tile${i} { transform-box: fill-box; transform-origin: center; animation: flip${i} 12s cubic-bezier(.2,.8,.2,1) infinite; }
    `;
    })
    .join('\n');

  const body = `
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="47" y="32" width="12" height="12" rx="3" fill="${t.squares[3]}"/>
    <text x="69" y="43" font-size="15" font-weight="700" fill="${t.secondary}">stack</text>
    <text x="${W - 47}" y="43" font-size="13" font-weight="400" fill="${t.secondary}" text-anchor="end">${config.stack.length} tools</text>
    <line x1="47" y1="60" x2="${W - 47}" y2="60" stroke="${t.border}" stroke-width="1"/>
    ${tilesSvg}
  `;

  const chars = 'stack tools ' + config.stack.map((s) => s.name).join(' ');
  return wrapSvg({
    width: W,
    height: H,
    title: 'Tech Stack',
    css,
    body,
    chars,
  });
}

// ============================================================
// 4. STATS CARD (630 x 340) — half width, stacked block towers
// ============================================================
async function renderStats(mode, data) {
  const t = config.theme[mode];
  const W = 630;
  const H = 340;
  const metrics = [
    { label: 'Commits', value: data.stats.commits },
    { label: 'PRs', value: data.stats.prs },
    { label: 'Issues', value: data.stats.issues },
    { label: 'Stars', value: data.stats.stars },
    { label: 'Repos', value: data.stats.repos },
  ];

  const maxLog = Math.max(1, ...metrics.map((m) => Math.log10(m.value + 1)));
  const maxBlocks = 11;
  const colW = 104;
  const blockW = 48;
  const blockH = 14;
  const blockGap = 4;
  const startX = (W - metrics.length * colW) / 2;
  const baseY = 278;

  const towers = [];
  const blockStyles = [];
  let blockIdx = 0;

  metrics.forEach((m, mi) => {
    const cx = startX + mi * colW + colW / 2;
    const count =
      m.value <= 0
        ? 1
        : Math.max(1, Math.round((Math.log10(m.value + 1) / maxLog) * maxBlocks));

    for (let b = 0; b < count; b++) {
      const y = baseY - (b + 1) * (blockH + blockGap);
      const shadeIdx =
        m.value <= 0
          ? 0
          : Math.min(4, 1 + Math.floor((b / Math.max(1, count - 1)) * 3.99));
      const delayPct = (mi * 2.4 + b * 0.9).toFixed(1);
      const endPct = (parseFloat(delayPct) + 5.5).toFixed(1);
      blockStyles.push(`
        @keyframes drop${blockIdx} {
          0%, ${delayPct}% { opacity: 0; transform: translateY(-28px); }
          ${endPct}%, 88% { opacity: 1; transform: translateY(0); }
          94%, 100% { opacity: 0; transform: translateY(-28px); }
        }
        .blk${blockIdx} { animation: drop${blockIdx} 12s cubic-bezier(.25,.9,.3,1) infinite; }
      `);
      towers.push(
        `<rect class="blk${blockIdx}" x="${(cx - blockW / 2).toFixed(1)}" y="${y}" width="${blockW}" height="${blockH}" rx="3.5" fill="${t.squares[shadeIdx]}"/>`,
      );
      blockIdx++;
    }

    const topY = baseY - count * (blockH + blockGap) - 10;
    const valDelay = (mi * 2.4 + count * 0.9 + 2).toFixed(1);
    const valEnd = (parseFloat(valDelay) + 4.5).toFixed(1);
    blockStyles.push(`
      @keyframes num${mi} {
        0%, ${valDelay}% { opacity: 0; transform: translateY(6px); }
        ${valEnd}%, 88% { opacity: 1; transform: translateY(0); }
        94%, 100% { opacity: 0; transform: translateY(6px); }
      }
      .num${mi} { animation: num${mi} 12s ease-out infinite; }
    `);
    towers.push(
      `<text class="num${mi}" x="${cx}" y="${topY}" font-size="16" font-weight="700" fill="${t.text}" text-anchor="middle">${m.value}</text>`,
    );
    towers.push(
      `<text x="${cx}" y="${baseY + 26}" font-size="13" font-weight="400" fill="${t.secondary}" text-anchor="middle">${esc(m.label)}</text>`,
    );
  });

  const body = `
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="34" y="30" width="12" height="12" rx="3" fill="${t.squares[3]}"/>
    <text x="56" y="41" font-size="15" font-weight="700" fill="${t.secondary}">stats</text>
    ${data.isSample ? sampleBadgeSvg(W - 122, 24, t) : ''}
    <line x1="34" y1="58" x2="${W - 34}" y2="58" stroke="${t.border}" stroke-width="1"/>
    <line x1="40" y1="${baseY}" x2="${W - 40}" y2="${baseY}" stroke="${t.border}" stroke-width="1.5"/>
    ${towers.join('\n')}
  `;

  const chars = 'stats Sample data Commits PRs Issues Stars Repos';
  return wrapSvg({
    width: W,
    height: H,
    title: 'GitHub Stats',
    css: blockStyles.join('\n'),
    body,
    chars,
  });
}

// ============================================================
// 5. LANGUAGES CARD (630 x 340) — half width, 10x10 grid (1% each)
// ============================================================
async function renderLanguages(mode, data) {
  const t = config.theme[mode];
  const W = 630;
  const H = 340;

  // Pick top 5 languages and bucket remainder into Other so total = exactly 100 squares
  const raw = (data.languages ?? []).slice(0, 5);
  const langItems = raw.map((l) => ({
    name: l.name,
    count: Math.round(l.percent ?? 0),
  }));
  let sum = langItems.reduce((a, b) => a + b.count, 0);
  if (sum < 100) {
    const existingOther = langItems.find((l) => l.name === 'Other');
    if (existingOther) existingOther.count += 100 - sum;
    else langItems.push({ name: 'Other', count: 100 - sum });
  } else if (sum > 100 && langItems.length > 0) {
    langItems[0].count -= sum - 100;
  }

  // Color palette mapped to 5-6 distinct shades
  const langColors = [
    t.squares[4],
    t.squares[3],
    t.squares[2],
    t.squares[1],
    lerpHex(t.squares[0], t.secondary, 0.35),
    t.squares[0],
  ];

  const cells = [];
  for (let i = 0; i < langItems.length; i++) {
    const color = langColors[i] ?? t.squares[0];
    for (let k = 0; k < langItems[i].count; k++) {
      if (cells.length < 100) cells.push(color);
    }
  }
  while (cells.length < 100) cells.push(t.squares[0]);

  const gCell = 19;
  const gGap = 4;
  const gPitch = gCell + gGap;
  const gX = 38;
  const gY = 78;

  const gridRects = [];
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const band = Math.floor((i / 99) * 19);
    gridRects.push(
      `<rect class="lg lg${band}" x="${gX + c * gPitch}" y="${gY + r * gPitch}" width="${gCell}" height="${gCell}" rx="4" fill="${cells[i]}"/>`,
    );
  }

  const gridCss = Array.from({ length: 20 }, (_, i) => {
    const s = (i * 1.1).toFixed(1);
    const e = (i * 1.1 + 3.8).toFixed(1);
    return `
      @keyframes lg${i} {
        0%, ${s}% { opacity: 0.08; transform: scale(0.5); }
        ${e}%, 88% { opacity: 1; transform: scale(1); }
        94%, 100% { opacity: 0.08; transform: scale(0.5); }
      }
      .lg${i} { transform-box: fill-box; transform-origin: center; animation: lg${i} 12s ease-out infinite; }
    `;
  }).join('\n');

  const legendX = 304;
  const legendStartY = 104;
  const legendSvg = langItems
    .map((l, i) => {
      const y = legendStartY + i * 34;
      const color = langColors[i] ?? t.squares[0];
      return `
      <g>
        <rect x="${legendX}" y="${y - 11}" width="14" height="14" rx="3.5" fill="${color}" stroke="${t.border}" stroke-width="0.6"/>
        <text x="${legendX + 24}" y="${y + 1}" font-size="14" font-weight="700" fill="${t.text}">${esc(l.name)}</text>
        <text x="${W - 38}" y="${y + 1}" font-size="14" font-weight="400" fill="${t.secondary}" text-anchor="end">${l.count}%</text>
      </g>`;
    })
    .join('\n');

  const body = `
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="34" y="30" width="12" height="12" rx="3" fill="${t.squares[3]}"/>
    <text x="56" y="41" font-size="15" font-weight="700" fill="${t.secondary}">languages</text>
    ${data.isSample ? sampleBadgeSvg(W - 122, 24, t) : ''}
    <line x1="34" y1="58" x2="${W - 34}" y2="58" stroke="${t.border}" stroke-width="1"/>
    <g>${gridRects.join('')}</g>
    <g>${legendSvg}</g>
    <text x="${legendX}" y="302" font-size="11" fill="${t.secondary}">each square = 1% of code</text>
  `;

  const chars = 'languages Sample data each square = 1% of code ' + langItems.map((l) => l.name).join(' ');
  return wrapSvg({
    width: W,
    height: H,
    title: 'Languages',
    css: gridCss,
    body,
    chars,
  });
}

// ============================================================
// 6. STREAK CARD (1280 x 330) — Full year graph + longest streak highlight
// ============================================================
async function renderStreak(mode, data) {
  const t = config.theme[mode];
  const W = 1280;
  const H = 330;
  const weeks = data.contributions.weeks ?? [];
  const days = data.contributions.days ?? [];
  const streak = computeStreaks(days);

  const cell = 13.5;
  const gap = 3;
  const pitch = cell + gap; // 16.5
  const calX = 40;
  const calY = 116;

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let lastMonth = -1;
  let lastMonthWeek = -10;
  const monthLabels = [];
  const calRects = [];
  const streakHighlightRects = [];

  const streakOrder = new Map();
  let sIdx = 0;
  for (const d of days) {
    if (streak.longestDates.has(d.date)) {
      streakOrder.set(d.date, sIdx++);
    }
  }
  const totalStreakDays = Math.max(1, sIdx);

  weeks.forEach((week, wi) => {
    const firstDay = week.contributionDays?.[0];
    if (firstDay) {
      const m = new Date(firstDay.date + 'T00:00:00Z').getUTCMonth();
      if (m !== lastMonth && wi < weeks.length - 2 && wi - lastMonthWeek >= 3) {
        lastMonth = m;
        lastMonthWeek = wi;
        monthLabels.push(
          `<text x="${(calX + wi * pitch).toFixed(1)}" y="${calY - 12}" font-size="11.5" fill="${t.secondary}">${monthNames[m]}</text>`,
        );
      }
    }
    (week.contributionDays ?? []).forEach((d, di) => {
      const x = (calX + wi * pitch).toFixed(1);
      const y = (calY + di * pitch).toFixed(1);
      const lvl = levelMap[d.contributionLevel] ?? 0;
      const band = Math.floor((wi / Math.max(1, weeks.length - 1)) * 15);
      calRects.push(
        `<rect class="cal cal${band}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${t.squares[lvl]}"/>`,
      );
      if (streakOrder.has(d.date)) {
        const ord = streakOrder.get(d.date);
        const sBand = Math.floor((ord / totalStreakDays) * 14);
        streakHighlightRects.push(
          `<rect class="stk stk${sBand}" x="${(parseFloat(x) - 0.8).toFixed(1)}" y="${(parseFloat(y) - 0.8).toFixed(1)}" width="${(cell + 1.6).toFixed(1)}" height="${(cell + 1.6).toFixed(1)}" rx="3.4" fill="${t.squares[4]}" stroke="${t.text}" stroke-width="1.2"/>`,
        );
      }
    });
  });

  const calCss = Array.from({ length: 16 }, (_, i) => {
    const s = (i * 0.9).toFixed(1);
    const e = (i * 0.9 + 4.0).toFixed(1);
    return `
      @keyframes cal${i} {
        0%, ${s}% { opacity: 0.12; }
        ${e}%, 88% { opacity: 1; }
        94%, 100% { opacity: 0.12; }
      }
      .cal${i} { animation: cal${i} 12s ease-out infinite; }
    `;
  }).join('\n');

  const stkCss = Array.from({ length: 15 }, (_, i) => {
    const s = (18 + i * 1.1).toFixed(1);
    const e = (21 + i * 1.1).toFixed(1);
    return `
      @keyframes stk${i} {
        0%, ${s}% { opacity: 0; transform: scale(0.7); }
        ${e}%, 88% { opacity: 1; transform: scale(1); }
        94%, 100% { opacity: 0; transform: scale(0.7); }
      }
      .stk${i} { transform-box: fill-box; transform-origin: center; animation: stk${i} 12s ease-out infinite; }
    `;
  }).join('\n');

  const statX = 968;
  const totalRange =
    days.length > 0
      ? `${formatDateFull(days[0].date)} - ${formatDateShort(days[days.length - 1].date)}`
      : '';
  const curRange =
    streak.current > 0
      ? `${formatDateShort(streak.currentStart)} - ${formatDateShort(streak.currentEnd)}`
      : 'No active streak';
  const longRange =
    streak.longest > 0
      ? `${formatDateShort(streak.longestStart)} - ${formatDateShort(streak.longestEnd)}`
      : 'No streak yet';

  const body = `
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="40" y="32" width="12" height="12" rx="3" fill="${t.squares[3]}"/>
    <text x="62" y="43" font-size="15" font-weight="700" fill="${t.secondary}">contributions &amp; streak</text>
    ${data.isSample ? sampleBadgeSvg(W - 130, 26, t) : ''}
    <line x1="40" y1="62" x2="${W - 40}" y2="62" stroke="${t.border}" stroke-width="1"/>

    <g>${monthLabels.join('')}</g>
    <g>${calRects.join('')}</g>
    <g>${streakHighlightRects.join('')}</g>

    <g transform="translate(${calX}, 268)">
      <text x="0" y="11" font-size="11.5" fill="${t.secondary}">Less</text>
      ${t.squares
        .map(
          (c, i) => `<rect x="${38 + i * 17}" y="0" width="13" height="13" rx="2.8" fill="${c}"/>`,
        )
        .join('')}
      <text x="128" y="11" font-size="11.5" fill="${t.secondary}">More</text>
      <rect x="190" y="0" width="13" height="13" rx="2.8" fill="${t.squares[4]}" stroke="${t.text}" stroke-width="1.2"/>
      <text x="210" y="11" font-size="11.5" fill="${t.secondary}">Longest streak highlighted</text>
    </g>

    <line x1="940" y1="84" x2="940" y2="296" stroke="${t.border}" stroke-width="1"/>

    <g transform="translate(${statX}, 102)">
      <text x="0" y="0" font-size="12" font-weight="700" fill="${t.secondary}">TOTAL CONTRIBUTIONS</text>
      <text x="0" y="32" font-size="30" font-weight="700" fill="${t.text}">${data.contributions.total}</text>
      <text x="0" y="50" font-size="11.5" fill="${t.secondary}">${esc(totalRange)}</text>

      <text x="0" y="84" font-size="12" font-weight="700" fill="${t.secondary}">CURRENT STREAK</text>
      <text x="0" y="114" font-size="28" font-weight="700" fill="${t.squares[3]}">${streak.current} <tspan font-size="15" font-weight="400" fill="${t.secondary}">days</tspan></text>
      <text x="0" y="132" font-size="11.5" fill="${t.secondary}">${esc(curRange)}</text>

      <text x="0" y="164" font-size="12" font-weight="700" fill="${t.secondary}">LONGEST STREAK</text>
      <text x="0" y="194" font-size="28" font-weight="700" fill="${t.text}">${streak.longest} <tspan font-size="15" font-weight="400" fill="${t.secondary}">days</tspan></text>
      <text x="0" y="212" font-size="11.5" fill="${t.secondary}">${esc(longRange)}</text>
    </g>
  `;

  const chars =
    'contributions & streak Sample data Less More Longest streak highlighted TOTAL CONTRIBUTIONS CURRENT STREAK days - , ' +
    monthNames.join('') +
    totalRange +
    curRange +
    longRange;
  return wrapSvg({
    width: W,
    height: H,
    title: 'Contributions and Streak',
    css: calCss + stkCss,
    body,
    chars,
  });
}

// ============================================================
// 7a. PROJECTS HEADING CARD (1280 x 72)
// ============================================================
async function renderProjectsHeading(mode) {
  const t = config.theme[mode];
  const W = 1280;
  const H = 72;

  const strip = t.squares
    .map((c, i) => `<rect class="ph ph${i}" x="${W - 144 + i * 22}" y="27" width="16" height="16" rx="4" fill="${c}"/>`)
    .join('');

  const css = t.squares
    .map(
      (_, i) => `
      @keyframes ph${i} {
        0%, ${(i * 3).toFixed(1)}% { opacity: 0.15; transform: scale(0.6); }
        ${(i * 3 + 8).toFixed(1)}%, 88% { opacity: 1; transform: scale(1); }
        94%, 100% { opacity: 0.15; transform: scale(0.6); }
      }
      .ph${i} { transform-box: fill-box; transform-origin: center; animation: ph${i} 12s ease-out infinite; }
    `,
    )
    .join('\n');

  const body = `
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <rect x="40" y="28" width="14" height="14" rx="3.5" fill="${t.squares[3]}"/>
    <text x="66" y="42" font-size="18" font-weight="700" fill="${t.text}">projects</text>
    <text x="172" y="41" font-size="13" fill="${t.secondary}">·  ${config.projects.length} featured repositories</text>
    ${strip}
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: 'Projects',
    css,
    body,
    chars: 'projects · featured repositories',
  });
}

// ============================================================
// 7b. PROJECT CARD (630 x 216) — half width
// ============================================================
async function renderProjectCard(mode, proj, idx) {
  const t = config.theme[mode];
  const W = 630;
  const H = 216;
  const lines = wrapText(proj.description, 56).slice(0, 3);
  const descSvg = lines
    .map(
      (ln, i) =>
        `<text x="34" y="${102 + i * 21}" font-size="14" font-weight="400" fill="${t.secondary}">${esc(ln)}</text>`,
    )
    .join('\n');

  // Tag pills aligned neatly from right
  let tx = 34;
  const tagY = 166;
  const tagSvgs = (proj.tags ?? []).map((tag) => {
    const pw = Math.max(58, Math.round(tag.length * 7.6 + 22));
    const el = `
      <rect x="${tx}" y="${tagY}" width="${pw}" height="24" rx="6" fill="${t.squares[0]}" stroke="${t.border}" stroke-width="1"/>
      <text x="${tx + pw / 2}" y="${tagY + 16}" font-size="11.5" font-weight="400" fill="${t.secondary}" text-anchor="middle">${esc(tag)}</text>`;
    tx += pw + 8;
    return el;
  });

  const accentDot = t.squares[Math.min(4, 2 + (idx % 3))];
  const delay = (idx * 3.5).toFixed(1);
  const end = (parseFloat(delay) + 8).toFixed(1);
  const css = `
    @keyframes prjPop {
      0%, ${delay}% { opacity: 0.25; transform: scale(0.92); }
      ${end}%, 88% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0.25; transform: scale(0.92); }
    }
    .prj { transform-box: fill-box; transform-origin: center; animation: prjPop 12s ease-out infinite; }
    @keyframes pBadge {
      0%, ${(parseFloat(delay) + 4).toFixed(1)}% { opacity: 0; transform: scale(0.5); }
      ${(parseFloat(end) + 2).toFixed(1)}%, 88% { opacity: 1; transform: scale(1); }
      94%, 100% { opacity: 0; transform: scale(0.5); }
    }
    .pb { transform-box: fill-box; transform-origin: center; animation: pBadge 12s ease-out infinite; }
  `;

  const body = `
    <g class="prj">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
      <rect class="pb" x="34" y="34" width="16" height="16" rx="4" fill="${accentDot}"/>
      <text x="62" y="48" font-size="20" font-weight="700" fill="${t.text}">${esc(proj.name)}</text>

      <g class="pb" transform="translate(${W - 62}, 34)">
        <rect x="0" y="0" width="8" height="8" rx="2" fill="${t.squares[1]}"/>
        <rect x="11" y="0" width="8" height="8" rx="2" fill="${t.squares[3]}"/>
        <rect x="11" y="11" width="8" height="8" rx="2" fill="${t.squares[2]}"/>
      </g>

      <line x1="34" y1="68" x2="${W - 34}" y2="68" stroke="${t.border}" stroke-width="1"/>
      ${descSvg}

      <circle cx="${W - 38}" cy="${tagY + 12}" r="5.5" fill="${t.squares[3]}"/>
      <text x="${W - 50}" y="${tagY + 16}" font-size="12.5" font-weight="700" fill="${t.text}" text-anchor="end">${esc(proj.language)}</text>

      ${tagSvgs.join('')}
    </g>
  `;

  const chars = `${proj.name} ${proj.description} ${proj.language} ${(proj.tags ?? []).join(' ')}`;
  return wrapSvg({
    width: W,
    height: H,
    title: `${proj.name} — ${proj.description}`,
    css,
    body,
    chars,
  });
}

// ============================================================
// 8. LINK BUTTON CARD (296 x 96) — 23% width in README
// ============================================================
async function renderLinkCard(mode, link, idx) {
  const t = config.theme[mode];
  const W = 296;
  const H = 96;
  const delay = (idx * 2.5).toFixed(1);
  const end = (parseFloat(delay) + 8).toFixed(1);

  const css = `
    @keyframes lnk {
      0%, ${delay}% { opacity: 0.25; transform: translateY(4px); }
      ${end}%, 88% { opacity: 1; transform: translateY(0); }
      94%, 100% { opacity: 0.25; transform: translateY(4px); }
    }
    .lk { animation: lnk 12s ease-out infinite; }
  `;

  const handleSize = link.handle.length > 18 ? 10.5 : 12.5;
  const body = `
    <g class="lk">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
      <rect x="20" y="22" width="52" height="52" rx="12" fill="${t.squares[0]}" stroke="${t.border}" stroke-width="1"/>
      <g transform="translate(33, 35)">
        ${renderIcon(link.icon, 26, t.squares[mode === 'light' ? 3 : 4])}
      </g>
      <text x="86" y="45" font-size="16" font-weight="700" fill="${t.text}">${esc(link.label)}</text>
      <text x="86" y="65" font-size="${handleSize}" font-weight="400" fill="${t.secondary}">${esc(link.handle)}</text>
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${link.label} (${link.handle})`,
    css,
    body,
    chars: `${link.label} ${link.handle}`,
  });
}

// ============================================================
// 9. FOOTER CARD (1280 x 92) — git push origin main
// ============================================================
async function renderFooter(mode) {
  const t = config.theme[mode];
  const W = 1280;
  const H = 92;
  const blocks = 24;
  const bW = 20;
  const bGap = 5;
  const barX = 330;
  const barY = 36;

  const rects = [];
  const styles = [];
  for (let i = 0; i < blocks; i++) {
    const shade = Math.min(4, 1 + Math.floor((i / (blocks - 1)) * 3.5));
    const s = (4 + i * 1.1).toFixed(1);
    const e = (7 + i * 1.1).toFixed(1);
    styles.push(`
      @keyframes fb${i} {
        0%, ${s}% { opacity: 0.12; }
        ${e}%, 88% { opacity: 1; }
        94%, 100% { opacity: 0.12; }
      }
      .fb${i} { animation: fb${i} 12s ease-out infinite; }
    `);
    rects.push(
      `<rect x="${barX + i * (bW + bGap)}" y="${barY}" width="${bW}" height="20" rx="4" fill="${t.squares[0]}"/>`,
      `<rect class="fb${i}" x="${barX + i * (bW + bGap)}" y="${barY}" width="${bW}" height="20" rx="4" fill="${t.squares[shade]}"/>`,
    );
  }

  styles.push(`
    @keyframes okTxt {
      0%, 30% { opacity: 0; }
      35%, 88% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
    .ok { animation: okTxt 12s ease-out infinite; }
  `);

  const body = `
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <text x="44" y="52" font-size="16" font-weight="700" fill="${t.squares[3]}">$</text>
    <text x="64" y="52" font-size="16" font-weight="700" fill="${t.text}">git push origin main</text>
    ${rects.join('')}
    <text class="ok" x="${W - 44}" y="52" font-size="15" font-weight="700" fill="${t.secondary}" text-anchor="end">Everything up-to-date</text>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: 'git push origin main — Everything up-to-date',
    css: styles.join('\n'),
    body,
    chars: '$ git push origin main Everything up-to-date',
  });
}

// ============================================================
// README.md GENERATOR
// ============================================================
function pictureTag(name, width, alt) {
  return `<picture><source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg" /><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg" /><img src="profile/cards/${name}-light.svg" width="${width}" alt="${esc(alt)}" /></picture>`;
}

function buildReadme() {
  const projectPairs = [];
  for (let i = 0; i < config.projects.length; i += 2) {
    const pair = config.projects.slice(i, i + 2).map((p) => {
      return `<a href="${p.url}">${pictureTag(`project-${p.id}`, '49%', `${p.name}: ${p.description}`)}</a>`;
    });
    projectPairs.push(pair.join(' '));
  }

  const linkRow = config.links
    .map((l) => `<a href="${l.url}">${pictureTag(`link-${l.id}`, '23%', `${l.label} (${l.handle})`)}</a>`)
    .join(' ');

  return `${pictureTag('header', '100%', `${config.name} — ${config.role}, ${config.location}`)}

${pictureTag('about', '100%', `About ${config.name} as a git log graph`)}

${pictureTag('stack', '100%', `Tech stack: ${config.stack.map((s) => s.name).join(', ')}`)}

${pictureTag('stats', '49%', 'GitHub stats: commits, PRs, issues, stars, and repos')} ${pictureTag('languages', '49%', 'Top programming languages')}

${pictureTag('streak', '100%', 'GitHub contribution graph and streaks')}

${pictureTag('projects-heading', '100%', 'Featured projects')}

${projectPairs.join('\n\n')}

${linkRow}

${pictureTag('footer', '100%', 'git push origin main — Everything up-to-date')}
`;
}

// ============================================================
// MAIN
// ============================================================
await fs.mkdir(cardsDir, { recursive: true });
const data = await loadGitHubData();
const portraitGrid = await buildPortraitGrid();

const modes = ['light', 'dark'];
const written = [];

for (const mode of modes) {
  const outputs = [
    ['header', await renderHeader(mode, portraitGrid)],
    ['about', await renderAbout(mode)],
    ['stack', await renderStack(mode)],
    ['stats', await renderStats(mode, data)],
    ['languages', await renderLanguages(mode, data)],
    ['streak', await renderStreak(mode, data)],
    ['projects-heading', await renderProjectsHeading(mode)],
    ['footer', await renderFooter(mode)],
  ];

  for (let i = 0; i < config.projects.length; i++) {
    const p = config.projects[i];
    outputs.push([`project-${p.id}`, await renderProjectCard(mode, p, i)]);
  }

  for (let i = 0; i < config.links.length; i++) {
    const l = config.links[i];
    outputs.push([`link-${l.id}`, await renderLinkCard(mode, l, i)]);
  }

  for (const [name, svg] of outputs) {
    const file = path.join(cardsDir, `${name}-${mode}.svg`);
    await fs.writeFile(file, svg, 'utf8');
    written.push(file);
  }
}

await fs.writeFile(path.join(rootDir, 'README.md'), buildReadme(), 'utf8');
console.log(
  `Rendered ${written.length} SVG cards (${data.isSample ? 'sample data' : 'real GitHub data'}) and updated README.md`,
);
