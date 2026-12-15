// Builds the hand-drawn SVG art for the keenranlee/keenranlee profile README.
// Run from the repository root: node scripts/build-art.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'assets');
const fontDir = path.join(outDir, 'fonts');

const fontFiles = {
  serif: 'instrument-serif-latin-400-normal.woff2',
  serifItalic: 'instrument-serif-latin-400-italic.woff2',
  sans: 'space-grotesk-latin-wght-normal.woff2',
  mono: 'jetbrains-mono-latin-wght-normal.woff2',
};

const fontCache = new Map();
function fontData(file) {
  if (!fontCache.has(file)) {
    fontCache.set(file, fs.readFileSync(path.join(fontDir, file)).toString('base64'));
  }
  return fontCache.get(file);
}

function fontCSS({ serif = false, serifItalic = false, sans = false, mono = false } = {}) {
  const rules = [];
  if (serif) {
    rules.push(
      `@font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${fontData(fontFiles.serif)}) format('woff2')}`
    );
  }
  if (serifItalic) {
    rules.push(
      `@font-face{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${fontData(fontFiles.serifItalic)}) format('woff2')}`
    );
  }
  if (sans) {
    rules.push(
      `@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:300 700;font-display:block;src:url(data:font/woff2;base64,${fontData(fontFiles.sans)}) format('woff2')}`
    );
  }
  if (mono) {
    rules.push(
      `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:100 800;font-display:block;src:url(data:font/woff2;base64,${fontData(fontFiles.mono)}) format('woff2')}`
    );
  }
  return rules.join('\n');
}

const SERIF = "'Instrument Serif', Georgia, 'Times New Roman', serif";
const SANS = "'Space Grotesk', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace";

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function writeAsset(relPath, content) {
  const file = path.join(outDir, relPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
  console.log(`wrote assets/${relPath} (${(Buffer.byteLength(content) / 1024).toFixed(1)} KB)`);
}

/* ------------------------------------------------------------------ *
 * Banner
 * ------------------------------------------------------------------ */

function buildBanner(theme) {
  const dark = theme === 'dark';
  const p = dark
    ? {
        bg: '#06070b',
        grid: '#ffffff',
        gridOpacity: '0.038',
        line: '#ffffff',
        lineOpacity: '0.12',
        ruleOpacity: '0.09',
        text: '#f4f1e7',
        strong: '#fffdf5',
        muted: '#8f949f',
        dim: '#727784',
        accent: '#b8c7e6',
        accent2: '#d3b9d9',
        accent3: '#e6b8a4',
        chipFill: '#ffffff',
        chipFillOpacity: '0.04',
        chipStrokeOpacity: '0.15',
        glow: { blue: '0.46', lilac: '0.34', peach: '0.26' },
        nameFrom: '#fffdf5',
        nameTo: '#b8c7e6',
        grainOpacity: '0.11',
        grainBlend: 'overlay',
        markOpacity: '0.42',
      }
    : {
        bg: '#f2efe6',
        grid: '#17160f',
        gridOpacity: '0.05',
        line: '#17160f',
        lineOpacity: '0.15',
        ruleOpacity: '0.11',
        text: '#17160f',
        strong: '#060603',
        muted: '#65635a',
        dim: '#8b877a',
        accent: '#4f6182',
        accent2: '#855f7a',
        accent3: '#9a6a4f',
        chipFill: '#ffffff',
        chipFillOpacity: '0.55',
        chipStrokeOpacity: '0.16',
        glow: { blue: '0.26', lilac: '0.18', peach: '0.15' },
        nameFrom: '#17160f',
        nameTo: '#4f6182',
        grainOpacity: '0.07',
        grainBlend: 'multiply',
        markOpacity: '0.45',
      };

  const css = `
${fontCSS({ serif: true, serifItalic: true, mono: true })}
.g1{animation:drift1 18s ease-in-out infinite alternate}
.g2{animation:drift2 22s ease-in-out infinite alternate}
.g3{animation:drift3 20s ease-in-out infinite alternate}
@keyframes drift1{from{transform:translate(-16px,-6px)}to{transform:translate(20px,14px)}}
@keyframes drift2{from{transform:translate(12px,8px)}to{transform:translate(-18px,-10px)}}
@keyframes drift3{from{transform:translate(-8px,4px)}to{transform:translate(16px,-10px)}}
.pulse{animation:pulse 3.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
.orbit{transform-origin:806px 136px;animation:spin 46s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.twinkle{animation:twinkle 5s ease-in-out infinite}
@keyframes twinkle{0%,100%{opacity:.25}50%{opacity:.9}}
@media (prefers-reduced-motion:reduce){.g1,.g2,.g3,.pulse,.orbit,.twinkle{animation:none}}
`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 360" width="1280" height="360" role="img" aria-labelledby="title desc">
  <title id="title">Keenran Lee — Keenran / Signal</title>
  <desc id="desc">A personal corner for Minecraft, web security, badminton, creative development and quantitative finance.</desc>
  <defs>
    <style><![CDATA[${css}]]></style>
    <radialGradient id="glowBlue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="${p.glow.blue}"/>
      <stop offset="62%" stop-color="${p.accent}" stop-opacity="${Number(p.glow.blue) * 0.32}"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowLilac" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent2}" stop-opacity="${p.glow.lilac}"/>
      <stop offset="100%" stop-color="${p.accent2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowPeach" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent3}" stop-opacity="${p.glow.peach}"/>
      <stop offset="100%" stop-color="${p.accent3}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nameGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.nameFrom}"/>
      <stop offset="56%" stop-color="${p.nameFrom}"/>
      <stop offset="100%" stop-color="${p.nameTo}"/>
    </linearGradient>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M64 0H0V64" fill="none" stroke="${p.grid}" stroke-opacity="${p.gridOpacity}" stroke-width="1"/>
    </pattern>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>

  <rect width="1280" height="360" fill="${p.bg}"/>
  <rect width="1280" height="360" fill="url(#grid)"/>

  <g>
    <ellipse class="g1" cx="1030" cy="56" rx="470" ry="270" fill="url(#glowBlue)"/>
    <ellipse class="g2" cx="150" cy="316" rx="450" ry="260" fill="url(#glowLilac)"/>
    <ellipse class="g3" cx="780" cy="388" rx="390" ry="200" fill="url(#glowPeach)"/>
  </g>

  <rect width="1280" height="360" filter="url(#grain)" opacity="${p.grainOpacity}" style="mix-blend-mode:${p.grainBlend}"/>

  <!-- registration marks -->
  <g stroke="${p.line}" stroke-opacity="${p.markOpacity}" stroke-width="1" fill="none">
    <path d="M34 40h8M38 36v8"/>
    <path d="M1238 40h8M1242 36v8"/>
    <path d="M34 320h8M38 316v8"/>
    <path d="M1238 320h8M1242 316v8"/>
  </g>

  <!-- frame -->
  <g fill="none" stroke="${p.line}" stroke-opacity="${p.lineOpacity}" stroke-width="1">
    <path d="M0 0.5H1280"/>
    <path d="M0 359.5H1280"/>
    <path d="M76 74V296"/>
    <path d="M1204 74V296"/>
  </g>
  <path d="M76 220H1204" stroke="${p.line}" stroke-opacity="${p.ruleOpacity}" stroke-width="1"/>

  <!-- top labels -->
  <g font-family="${MONO}" font-size="12" letter-spacing="2.3">
    <circle class="pulse" cx="80" cy="46" r="3" fill="${p.accent2}"/>
    <text x="94" y="51" fill="${p.muted}">KEENRAN / SIGNAL</text>
    <text x="1204" y="51" text-anchor="end" fill="${p.muted}">PORTFOLIO / 2026</text>
  </g>

  <!-- status chip -->
  <g>
    <rect x="526" y="32" width="228" height="28" rx="14" fill="${p.chipFill}" fill-opacity="${p.chipFillOpacity}" stroke="${p.line}" stroke-opacity="${p.chipStrokeOpacity}"/>
    <circle class="pulse" cx="546" cy="46" r="3" fill="${p.accent3}"/>
    <text x="559" y="50.5" font-family="${MONO}" font-size="10.5" font-weight="600" letter-spacing="2" fill="${p.text}">OPEN TO WEIRD IDEAS</text>
  </g>

  <!-- wordmark -->
  <text x="94" y="197" font-family="${SERIF}" font-size="146" font-weight="400" letter-spacing="-4.6" fill="url(#nameGrad)">Keenran</text>
  <text x="1188" y="301" text-anchor="end" font-family="${SERIF}" font-size="124" font-style="italic" font-weight="400" letter-spacing="-3.8" fill="${p.accent}">Lee</text>

  <!-- signal mark -->
  <g transform="translate(806 136)">
    <circle r="66" fill="none" stroke="${p.accent2}" stroke-opacity="0.18" stroke-width="1"/>
    <g class="orbit">
      <circle r="66" fill="none" stroke="${p.accent2}" stroke-opacity="0.7" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="26 388.7"/>
    </g>
    <circle class="twinkle" cx="-47" cy="-46" r="2" fill="${p.accent3}"/>
    <circle class="twinkle" cx="58" cy="34" r="1.6" fill="${p.accent}" style="animation-delay:1.6s"/>
    <g stroke="${p.accent2}" stroke-width="2.4" stroke-linecap="round">
      <path d="M0-22V22"/>
      <path d="M-22 0H22"/>
      <path d="M-15.6-15.6L15.6 15.6"/>
      <path d="M15.6-15.6L-15.6 15.6"/>
    </g>
    <circle r="4.2" fill="${p.bg}" stroke="${p.accent3}" stroke-width="1.6"/>
  </g>

  <!-- tiny sparkles -->
  <g fill="${p.accent3}">
    <path class="twinkle" d="M1116 118l1.6 5.4 5.4 1.6-5.4 1.6-1.6 5.4-1.6-5.4-5.4-1.6 5.4-1.6z" opacity="0.8"/>
    <path class="twinkle" d="M150 246l1.2 4 4 1.2-4 1.2-1.2 4-1.2-4-4-1.2 4-1.2z" style="animation-delay:2s"/>
  </g>

  <!-- bottom labels -->
  <g font-family="${MONO}" font-size="11.5" letter-spacing="1.75" fill="${p.muted}">
    <text x="76" y="332">MINECRAFT · WEB SECURITY · BADMINTON · CREATIVE DEVELOPMENT · QUANT FINANCE</text>
    <text x="1204" y="332" text-anchor="end">GUANGDONG / UTC+8</text>
  </g>
</svg>
`;
}

/* ------------------------------------------------------------------ *
 * Interests bento panel
 * ------------------------------------------------------------------ */

function iconMinecraft(color) {
  // 8x8 creeper face; the 6x6 pattern spans x/y 4..28 inside a 32px box
  const cell = 4;
  const off = 0;
  const gap = 0.45;
  const fill = (x, y, w = 1, h = 1) =>
    `<rect x="${(off + x * cell).toFixed(2)}" y="${(off + y * cell).toFixed(2)}" width="${(w * cell - gap).toFixed(2)}" height="${(h * cell - gap).toFixed(2)}" rx="0.45"/>`;
  const cells = [
    [1, 1, 2, 2],
    [5, 1, 2, 2],
    [3, 3, 2, 2],
    [2, 4, 1, 2],
    [5, 4, 1, 2],
    [3, 5, 2, 2],
    [2, 6, 1, 1],
    [5, 6, 1, 1],
  ];
  return `<g fill="${color}">${cells.map(([x, y, w, h]) => fill(x, y, w, h)).join('')}</g>`;
}

function iconSecurity(color) {
  return `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 3.4l9.8 3.9v7.6c0 6.1-4.1 10.2-9.8 12.7C10.3 25.1 6.2 21 6.2 14.9V7.3z"/>
    <path d="M11.6 15.9l3.1 3.1 5.9-6.3"/>
  </g>`;
}

function iconBadminton(color) {
  return `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="rotate(34 16 16)">
    <path d="M12.4 21.4L6.4 6.2Q16 1.8 25.6 6.2L19.6 21.4Z" fill="${color}" fill-opacity="0.12"/>
    <path d="M13.5 21.4l-2-16.3M18.5 21.4l2-16.3M16 21.4V3.3"/>
    <path d="M9.6 13.2Q16 10.9 22.4 13.2"/>
    <circle cx="16" cy="25" r="3.5" fill="${color}" fill-opacity="0.22"/>
  </g>`;
}

function iconCreative(color) {
  return `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10.2 10.6L4.4 16l5.8 5.4"/>
    <path d="M21.8 10.6L27.6 16l-5.8 5.4"/>
    <path d="M18.1 8.2l-4.2 15.6"/>
    <path d="M24.9 3.2l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" fill="${color}" stroke="none"/>
  </g>`;
}

function iconQuant(color) {
  return `<g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M8 8.4v3.2M8 21.2v3M16 4.8v3.4M16 17.4v4.2M24 11.8v3.4M24 21.8v3.2"/>
    <rect x="5.2" y="11.6" width="5.6" height="9.6" rx="1.2" fill="${color}" fill-opacity="0.14"/>
    <rect x="13.2" y="8.2" width="5.6" height="9.2" rx="1.2" fill="${color}" fill-opacity="0.14"/>
    <rect x="21.2" y="15.2" width="5.6" height="6.6" rx="1.2" fill="${color}" fill-opacity="0.14"/>
  </g>`;
}

function buildInterests(theme) {
  const dark = theme === 'dark';
  const p = dark
    ? {
        panel: '#07090e',
        panelBorder: '#1d222d',
        panelGlow: { blue: '0.20', lilac: '0.13', peach: '0.10' },
        card: '#0d1119',
        cardBorder: '#202634',
        cardGlow: '0.16',
        title: '#f4f1e7',
        body: '#a3a7b1',
        muted: '#7f8592',
        dim: '#5f6673',
        grid: '#ffffff',
        gridOpacity: '0.028',
        colors: ['#b8c7e6', '#d3b9d9', '#e6b8a4', '#b8c7e6', '#d3b9d9'],
      }
    : {
        panel: '#f8f5ed',
        panelBorder: '#d9d2c2',
        panelGlow: { blue: '0.16', lilac: '0.11', peach: '0.09' },
        card: '#fffdf8',
        cardBorder: '#e4ddcf',
        cardGlow: '0.11',
        title: '#17160f',
        body: '#65635a',
        muted: '#8b877a',
        dim: '#a8a294',
        grid: '#17160f',
        gridOpacity: '0.035',
        colors: ['#4f6182', '#855f7a', '#9a6a4f', '#4f6182', '#855f7a'],
      };

  const cards = [
    { i: '01', title: 'Minecraft', lines: ['Blocks, redstone, and worlds', 'worth getting lost in.'], icon: iconMinecraft },
    { i: '02', title: 'Web security', lines: ['Taking things apart to see', 'how they hold up.'], icon: iconSecurity },
    { i: '03', title: 'Badminton', lines: ['A good rally clears', 'the head.'], icon: iconBadminton },
    { i: '04', title: 'Creative development', lines: ['Playful interfaces, small experiments —', 'things that move.'], icon: iconCreative },
    { i: '05', title: 'Quantitative finance', lines: ['Markets, numbers, and', 'patient models.'], icon: iconQuant },
  ];

  const layout = [
    { x: 60, y: 92, w: 373.33, h: 232 },
    { x: 453.33, y: 92, w: 373.34, h: 232 },
    { x: 846.67, y: 92, w: 373.33, h: 232 },
    { x: 60, y: 344, w: 570, h: 224 },
    { x: 650, y: 344, w: 570, h: 224 },
  ];

  const defs = [];
  const cardMarkup = cards
    .map((card, idx) => {
      const box = layout[idx];
      const accent = p.colors[idx];
      const clip = `clipCard${idx}`;
      defs.push(
        `<clipPath id="${clip}"><rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="18"/></clipPath>`
      );
      const titleY = box.y + 146;
      return `
    <g>
      <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="18" fill="${p.card}" stroke="${p.cardBorder}" stroke-width="1"/>
      <g clip-path="url(#${clip})">
        <circle cx="${box.x + box.w - 20}" cy="${box.y + 6}" r="170" fill="${accent}" opacity="${p.cardGlow}" filter="url(#softBlur)"/>
      </g>
      <text x="${box.x + 28}" y="${box.y + 46}" font-family="${MONO}" font-size="12.5" letter-spacing="2" fill="${p.muted}">${card.i}</text>
      <g transform="translate(${(box.x + box.w - 28 - 36).toFixed(1)} ${(box.y + 21).toFixed(1)}) scale(1.12)">${card.icon(accent)}</g>
      <text x="${box.x + 28}" y="${titleY}" font-family="${SERIF}" font-size="40" font-weight="400" letter-spacing="-0.6" fill="${p.title}">${esc(card.title)}</text>
      <text x="${box.x + 28}" y="${titleY + 36}" font-family="${SANS}" font-size="17" font-weight="400" fill="${p.body}">${esc(card.lines[0])}</text>
      <text x="${box.x + 28}" y="${titleY + 61}" font-family="${SANS}" font-size="17" font-weight="400" fill="${p.body}">${esc(card.lines[1])}</text>
    </g>`;
    })
    .join('');

  const css = `
${fontCSS({ serif: true, sans: true, mono: true })}
.dot{animation:pulse 3.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.dot{animation:none}}
`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 626" width="1280" height="626" role="img" aria-labelledby="title desc">
  <title id="title">Threads — five things my days orbit</title>
  <desc id="desc">Minecraft, web security, badminton, creative development and quantitative finance.</desc>
  <defs>
    <style><![CDATA[${css}]]></style>
    <clipPath id="panelClip"><rect x="0.5" y="0.5" width="1279" height="625" rx="24"/></clipPath>
    <radialGradient id="pGlowBlue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.colors[0]}" stop-opacity="${p.panelGlow.blue}"/>
      <stop offset="100%" stop-color="${p.colors[0]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pGlowLilac" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.colors[1]}" stop-opacity="${p.panelGlow.lilac}"/>
      <stop offset="100%" stop-color="${p.colors[1]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pGlowPeach" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.colors[2]}" stop-opacity="${p.panelGlow.peach}"/>
      <stop offset="100%" stop-color="${p.colors[2]}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="pGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="${p.grid}" stroke-opacity="${p.gridOpacity}" stroke-width="1"/>
    </pattern>
    <filter id="softBlur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="46"/>
    </filter>
    ${defs.join('\n    ')}
  </defs>

  <g clip-path="url(#panelClip)">
    <rect width="1280" height="626" fill="${p.panel}"/>
    <rect width="1280" height="626" fill="url(#pGrid)"/>
    <ellipse cx="1120" cy="0" rx="480" ry="280" fill="url(#pGlowBlue)"/>
    <ellipse cx="80" cy="580" rx="460" ry="280" fill="url(#pGlowLilac)"/>
    <ellipse cx="700" cy="660" rx="420" ry="200" fill="url(#pGlowPeach)"/>
    ${cardMarkup}
  </g>
  <rect x="0.5" y="0.5" width="1279" height="625" rx="24" fill="none" stroke="${p.panelBorder}" stroke-width="1"/>

  <g font-family="${MONO}" font-size="12.5" letter-spacing="2.2" fill="${p.muted}">
    <circle class="dot" cx="63" cy="50" r="3" fill="${p.colors[1]}"/>
    <text x="77" y="54.5">THREADS / 01—05</text>
    <text x="1220" y="54.5" text-anchor="end">A FEW THINGS, KEPT CLOSE</text>
  </g>
</svg>
`;
}

/* ------------------------------------------------------------------ *
 * "More on GitHub" card (matches pinned repo card footprint, 400x120)
 * ------------------------------------------------------------------ */

function buildMoreCard(theme) {
  const dark = theme === 'dark';
  const p = dark
    ? {
        bg: '#0A0C12',
        border: '#1F2430',
        title: '#B8C7E6',
        text: '#A3A7B1',
        accent: '#D3B9D9',
        muted: '#7f8592',
        glow: '0.13',
      }
    : {
        bg: '#F8F5ED',
        border: '#D9D3C6',
        title: '#4F6182',
        text: '#65635A',
        accent: '#855F7A',
        muted: '#8b877a',
        glow: '0.09',
      };

  const css = `
${fontCSS({ sans: true, mono: true })}
`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" width="400" height="120" role="img" aria-label="More on GitHub — browse repositories">
  <defs>
    <style><![CDATA[${css}]]></style>
    <clipPath id="mClip"><rect x="0.5" y="0.5" width="399" height="119" rx="15.5"/></clipPath>
    <radialGradient id="mGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="${p.glow}"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g clip-path="url(#mClip)">
    <rect width="400" height="120" fill="${p.bg}"/>
    <circle cx="368" cy="8" r="120" fill="url(#mGlow)"/>
  </g>
  <rect x="0.5" y="0.5" width="399" height="119" rx="15.5" fill="none" stroke="${p.border}" stroke-width="1"/>

  <g transform="translate(25 21)" fill="none" stroke="${p.title}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3.2 2.2h8.4a2 2 0 012 2v10.6a1 1 0 01-1 1H4.2a1 1 0 01-1-1V3.2z" opacity="0"/>
    <path d="M4 2.5h8.2a1.3 1.3 0 011.3 1.3v9.4H4.6A1.6 1.6 0 013 11.6V3.8A1.3 1.3 0 014.3 2.5z"/>
    <path d="M4.6 13.2h8.9v1.6H4.6a1.6 1.6 0 010-3.2"/>
  </g>
  <text x="49" y="35" font-family="${SANS}" font-size="17" font-weight="600" fill="${p.title}">More on GitHub</text>
  <text x="25" y="61" font-family="${SANS}" font-size="13" fill="${p.text}">Experiments, forks and half-finished ideas.</text>

  <circle cx="29.5" cy="95" r="4" fill="${p.accent}"/>
  <text x="40" y="99" font-family="${SANS}" font-size="12.5" fill="${p.muted}">All repositories</text>
  <text x="374" y="99" text-anchor="end" font-family="${MONO}" font-size="12" fill="${p.accent}">→</text>
</svg>
`;
}

/* ------------------------------------------------------------------ *
 * Pill buttons
 * ------------------------------------------------------------------ */

function buildPrimaryButton(width, label) {
  const textWidth = label.length * 7.9;
  const arrowX = width - 38;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 50" width="${width}" height="50">
  <rect x="1" y="1" width="${width - 2}" height="48" rx="24" fill="#c5d2ea"/>
  <text x="26" y="31" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="15" font-weight="600" fill="#0a0c12">${esc(label)}</text>
  <path d="M${arrowX - 16} 25H${arrowX}M${arrowX - 6} 19L${arrowX} 25L${arrowX - 6} 31" fill="none" stroke="#0a0c12" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}

function buildGhostButton(width, label) {
  const arrowX = width - 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 50" width="${width}" height="50">
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="48.5" rx="24.25" fill="#10131b" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.5"/>
  <text x="26" y="31" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace" font-size="10.5" font-weight="600" letter-spacing="1.3" fill="#f4f1e7">${esc(label)}</text>
  <path d="M${arrowX - 14} 25H${arrowX}M${arrowX - 6} 19L${arrowX} 25L${arrowX - 6} 31" fill="none" stroke="#b8c7e6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
}

/* ------------------------------------------------------------------ */

const outputs = {
  'banner-dark.svg': buildBanner('dark'),
  'banner-light.svg': buildBanner('light'),
  'interests-dark.svg': buildInterests('dark'),
  'interests-light.svg': buildInterests('light'),
  'card-more-dark.svg': buildMoreCard('dark'),
  'card-more-light.svg': buildMoreCard('light'),
  'button-site.svg': buildPrimaryButton(300, 'Visit the website'),
  'button-email-me.svg': buildPrimaryButton(196, 'Email me'),
  'button-notes.svg': buildGhostButton(214, 'READ THE NOTES'),
};

for (const [name, content] of Object.entries(outputs)) {
  writeAsset(name, content);
}
