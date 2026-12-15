// Refreshes the contribution "signal" cards in profile/ from GitHub's GraphQL API.
// Usage: GITHUB_TOKEN=... node scripts/update-profile.mjs
// Optional: GITHUB_LOGIN (default keenranlee), CALENDAR_FILE (local JSON for offline previews)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const fontDir = path.join(root, 'assets', 'fonts');
const outDir = path.join(root, 'profile');

const LOGIN = process.env.GITHUB_LOGIN || 'keenranlee';
const TOKEN = process.env.GITHUB_TOKEN;

const FONTS = {
  serif: 'instrument-serif-latin-400-normal.woff2',
  sans: 'space-grotesk-latin-wght-normal.woff2',
  mono: 'jetbrains-mono-latin-wght-normal.woff2',
};
const fontData = Object.fromEntries(
  Object.entries(FONTS).map(([k, f]) => [k, fs.readFileSync(path.join(fontDir, f)).toString('base64')])
);
const fontCSS = `
@font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${fontData.serif}) format('woff2')}
@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:300 700;font-display:block;src:url(data:font/woff2;base64,${fontData.sans}) format('woff2')}
@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:100 800;font-display:block;src:url(data:font/woff2;base64,${fontData.mono}) format('woff2')}
`;
const SERIF = "'Instrument Serif', Georgia, 'Times New Roman', serif";
const SANS = "'Space Grotesk', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace";

const QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            weekday
          }
        }
      }
    }
  }
}`;

async function loadCalendar() {
  if (process.env.CALENDAR_FILE) {
    const raw = JSON.parse(fs.readFileSync(process.env.CALENDAR_FILE, 'utf8'));
    return raw.calendar ?? raw;
  }
  if (!TOKEN) throw new Error('GITHUB_TOKEN is required (or set CALENDAR_FILE for an offline preview).');
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'keenranlee-profile-signal',
    },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL responded ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join('; '));
  const user = json.data?.user;
  if (!user) throw new Error(`No GitHub user found for "${LOGIN}".`);
  return user.contributionsCollection.contributionCalendar;
}

function computeStats(calendar) {
  const days = calendar.weeks.flatMap((w) => w.contributionDays);
  const byDate = days
    .map((d) => ({ ...d, count: Number(d.contributionCount) || 0 }))
    .sort((a, b) => a.date.localeCompare(b.date));

  let total = 0;
  let activeDays = 0;
  let longest = 0;
  let run = 0;
  let busiest = 0;
  let busiestDate = '';
  let previous = null;

  for (const day of byDate) {
    total += day.count;
    if (day.count > 0) {
      activeDays += 1;
      const contiguous =
        previous &&
        (Date.parse(day.date + 'T00:00:00Z') - Date.parse(previous.date + 'T00:00:00Z')) / 86400000 === 1;
      run = contiguous ? run + 1 : 1;
      longest = Math.max(longest, run);
      if (day.count > busiest) {
        busiest = day.count;
        busiestDate = day.date;
      }
    } else {
      run = 0;
    }
    previous = day;
  }
  return { total, activeDays, longest, busiest, busiestDate, days: byDate };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildSignal(theme, calendar, stats) {
  const dark = theme === 'dark';
  const p = dark
    ? {
        panel: '#07090e',
        panelBorder: '#1d222d',
        title: '#f4f1e7',
        body: '#a3a7b1',
        muted: '#7f8592',
        dim: '#5f6673',
        line: '#ffffff',
        gridOpacity: '0.028',
        cells: ['#121722', '#2b3650', '#465a82', '#7d93bc', '#b8c7e6'],
        accents: ['#b8c7e6', '#d3b9d9', '#e6b8a4', '#b8c7e6'],
        glows: { blue: '0.18', lilac: '0.12', peach: '0.10' },
      }
    : {
        panel: '#f8f5ed',
        panelBorder: '#d9d2c2',
        title: '#17160f',
        body: '#65635a',
        muted: '#8b877a',
        dim: '#a8a294',
        line: '#17160f',
        gridOpacity: '0.035',
        cells: ['#ebe5d8', '#d3dcec', '#adbdd9', '#7f93b7', '#4f6182'],
        accents: ['#4f6182', '#855f7a', '#9a6a4f', '#4f6182'],
        glows: { blue: '0.14', lilac: '0.10', peach: '0.08' },
      };

  const W = 1280;
  const H = 356;
  const PAD = 60;
  const gridX = 98;
  const gridY = 158;
  const pitch = 16;
  const cell = 12;
  const cols = calendar.weeks.length;
  const maxCount = Math.max(1, ...stats.days.map((d) => d.count));
  const levelFor = (count) => {
    if (count <= 0) return 0;
    if (maxCount <= 4) return Math.min(4, count);
    return Math.max(1, Math.min(4, Math.ceil((count / maxCount) * 4)));
  };

  // cells
  const cellsMarkup = [];
  calendar.weeks.forEach((week, col) => {
    week.contributionDays.forEach((day) => {
      const count = Number(day.contributionCount) || 0;
      const level = levelFor(count);
      const x = gridX + col * pitch;
      const y = gridY + Number(day.weekday) * pitch;
      cellsMarkup.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${p.cells[level]}"><title>${day.date}: ${count} contribution${count === 1 ? '' : 's'}</title></rect>`
      );
    });
  });

  // month labels: first column where a new month appears
  const monthLabels = [];
  let lastMonth = -1;
  calendar.weeks.forEach((week, col) => {
    const first = week.contributionDays[0];
    if (!first) return;
    const month = Number(first.date.slice(5, 7)) - 1;
    if (month !== lastMonth) {
      if (col > 0) monthLabels.push({ col, label: MONTHS[month] });
      lastMonth = month;
    }
  });
  // If the calendar starts on the 1st of a month, label column 0.
  const firstDay = calendar.weeks[0]?.contributionDays[0];
  if (firstDay && Number(firstDay.date.slice(8, 10)) === 1) {
    monthLabels.unshift({ col: 0, label: MONTHS[Number(firstDay.date.slice(5, 7)) - 1] });
  }
  // Avoid a label that would sit awkwardly close to the right edge.
  const monthMarkup = monthLabels
    .filter((m) => m.col * pitch + 26 <= (cols - 1) * pitch + cell)
    .map((m) => `<text x="${gridX + m.col * pitch}" y="${gridY - 15}" font-family="${MONO}" font-size="12" letter-spacing="0.6" fill="${p.muted}">${m.label}</text>`)
    .join('');

  const legendY = 330;
  const weekdayMarkup = [
    { row: 1, label: 'Mon' },
    { row: 3, label: 'Wed' },
    { row: 5, label: 'Fri' },
  ]
    .map(
      ({ row, label }) =>
        `<text x="${gridX - 14}" y="${gridY + row * pitch + 10.5}" text-anchor="end" font-family="${MONO}" font-size="11.5" fill="${p.dim}">${label}</text>`
    )
    .join('');

  const legendSquares = p.cells
    .map((color, i) => `<rect x="${110 + i * 17}" y="${legendY - 12}" width="${cell}" height="${cell}" rx="3" fill="${color}"/>`)
    .join('');

  const statItems = [
    { value: stats.total, label: 'CONTRIBUTIONS' },
    { value: stats.activeDays, label: 'ACTIVE DAYS' },
    { value: stats.longest, label: 'LONGEST STREAK' },
    { value: stats.busiest, label: 'BUSIEST DAY' },
  ];
  const statMarkup = statItems
    .map((s, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 982 + col * 126;
      const valueY = 198 + row * 72;
      return `
      <text x="${x}" y="${valueY}" font-family="${SANS}" font-size="40" font-weight="600" letter-spacing="-0.8" fill="${p.accents[i]}">${String(s.value).padStart(2, '0')}</text>
      <text x="${x}" y="${valueY + 23}" font-family="${MONO}" font-size="11" letter-spacing="1" fill="${p.muted}">${s.label}</text>`;
    })
    .join('');

  const generated = new Date().toISOString().slice(0, 10);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="title desc">
  <title id="title">Contribution signal — ${stats.total} contributions in the last 12 months</title>
  <desc id="desc">A heatmap of GitHub contributions for ${LOGIN} from ${stats.days[0].date} to ${stats.days[stats.days.length - 1].date}: ${stats.activeDays} active days, longest streak ${stats.longest} days, busiest day ${stats.busiest} contributions. Updated ${generated}.</desc>
  <defs>
    <style><![CDATA[${fontCSS}
.dot{animation:pulse 3.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.dot{animation:none}}
]]></style>
    <clipPath id="panelClip"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="24"/></clipPath>
    <radialGradient id="gBlue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accents[0]}" stop-opacity="${p.glows.blue}"/>
      <stop offset="100%" stop-color="${p.accents[0]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gLilac" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accents[1]}" stop-opacity="${p.glows.lilac}"/>
      <stop offset="100%" stop-color="${p.accents[1]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gPeach" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accents[2]}" stop-opacity="${p.glows.peach}"/>
      <stop offset="100%" stop-color="${p.accents[2]}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="pGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="${p.line}" stroke-opacity="${p.gridOpacity}" stroke-width="1"/>
    </pattern>
  </defs>

  <g clip-path="url(#panelClip)">
    <rect width="${W}" height="${H}" fill="${p.panel}"/>
    <rect width="${W}" height="${H}" fill="url(#pGrid)"/>
    <ellipse cx="1130" cy="10" rx="470" ry="260" fill="url(#gBlue)"/>
    <ellipse cx="90" cy="330" rx="430" ry="260" fill="url(#gLilac)"/>
    <ellipse cx="700" cy="360" rx="400" ry="190" fill="url(#gPeach)"/>

    <!-- header -->
    <g font-family="${MONO}" font-size="12.5" letter-spacing="2.2" fill="${p.muted}">
      <circle class="dot" cx="${PAD + 3}" cy="49" r="3" fill="${p.accents[1]}"/>
      <text x="${PAD + 17}" y="53.5">SIGNAL / CONTRIBUTION PULSE</text>
      <text x="${W - PAD}" y="53.5" text-anchor="end">@${LOGIN.toUpperCase()} · UPDATED ${generated}</text>
    </g>
    <text x="${PAD}" y="108" font-family="${SERIF}" font-size="46" font-weight="400" letter-spacing="-0.8" fill="${p.title}">Twelve months of signal.</text>

    <!-- heatmap -->
    ${weekdayMarkup}
    ${monthMarkup}
    <g>${cellsMarkup.join('')}</g>

    <!-- legend -->
    <g font-family="${MONO}" font-size="12" letter-spacing="1.5" fill="${p.dim}">
      <text x="${PAD}" y="${legendY}">LESS</text>
      ${legendSquares}
      <text x="${110 + 5 * 17 + 3}" y="${legendY}">MORE</text>
    </g>

    <!-- stats panel -->
    <path d="M958 ${gridY - 20}V${gridY + 7 * pitch + 38}" stroke="${p.line}" stroke-opacity="0.10" stroke-width="1"/>
    ${statMarkup}

    <!-- footer -->
    <g font-family="${MONO}" font-size="11.5" letter-spacing="1.6" fill="${p.dim}">
      <text x="${W - PAD}" y="${legendY}" text-anchor="end">KEENRAN / SIGNAL · ${stats.days[0].date.slice(0, 4)}—${stats.days[stats.days.length - 1].date.slice(0, 4)}</text>
    </g>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="24" fill="none" stroke="${p.panelBorder}" stroke-width="1"/>
</svg>
`;
}

const calendar = await loadCalendar();
const stats = computeStats(calendar);
fs.mkdirSync(outDir, { recursive: true });
for (const theme of ['dark', 'light']) {
  const svg = buildSignal(theme, calendar, stats);
  const file = path.join(outDir, `heatmap-${theme}.svg`);
  fs.writeFileSync(file, svg, 'utf8');
  console.log(`wrote profile/heatmap-${theme}.svg (${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB)`);
}
console.log(
  `signal: ${stats.total} contributions · ${stats.activeDays} active days · longest streak ${stats.longest} · busiest day ${stats.busiest} (${stats.busiestDate})`
);
