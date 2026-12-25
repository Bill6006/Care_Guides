// The words, the order of the steps, and the lines and arrows drawn on each photo.
// Shared by the phone guide (index.html) and the poster (tools/poster.html).
// Positions come from lines.js and fade.js, in pixels on the original photos.
// There are two methods. The new one blends as it goes. The original one cuts lines first and blends them after. It stays until I've tried the new one on my own hair.

const HEIGHTS = {
  low:    { name: 'Low',    side: 'Temple corner',             neck: 'Just above the earlobe', keys: ['L4', 'L2', 'L1', 'L0', 'LN'] },
  medium: { name: 'Medium', side: 'Just below the top corner', neck: 'Halfway up the ear',     keys: ['M4', 'M2', 'M1', 'M0', 'MN'] },
  high:   { name: 'High',   side: 'Top corner',                neck: 'Top of the ear',         keys: ['H4', 'H2', 'H1', 'H0', 'HN'] },
};

const VIEWS = { left: 'Left', right: 'Right', back: 'Back', front: 'Front' };

// Words that are only for me. On my public site they're locked, like the photos.
const PRIVATE = {};

// My guards: the 11 that come with the Andis Envy II, with the numbers and mm Andis molds into them. Wahl's numbers differ at the short end:
// Wahl's #½ is 1.5 mm, which is Andis #0. Andis #½ is 2.4 mm.
const GUARDS = { '#0': '1.5 mm', '#½': '2.4 mm', '#1': '3 mm', '#1½': '4.5 mm', '#2': '6 mm', '#3': '10 mm', '#4': '13 mm', '#5': '16 mm', '#6': '19 mm', '#7': '22 mm', '#8': '25 mm' };
const size = big => GUARDS[big] || (big === 'No guard' ? 'About 1 mm' : ''), named = big => size(big) ? `${big} · ${size(big).toLowerCase()}` : big;

// The lever: closed is pushed up toward the blade. With no guard the blade leaves 0.3 mm closed and 1.8 mm open, so open is longer than #0.
const CLOSED = 'Lever closed', HALF = 'Lever halfway', OPEN = 'Lever open', NONE = 'No lever';
const LEVER = {      // the icon's arm, what to do, what to call it when it's already there, and how
  [CLOSED]: { css: 'closed', turn: -53, set: 'Close the lever', keep: 'Lever closed', how: 'Push it up, toward the blade.', done: "It's closed" },
  [HALF]: { css: 'half', turn: 0, set: 'Lever halfway', keep: 'Lever halfway', how: 'Stop in the middle. It may not click.', done: "It's halfway" },
  [OPEN]: { css: 'open', turn: 53, set: 'Open the lever', keep: 'Keep lever open', how: 'Push it down, away from the blade.', done: "It's open" },
};
// Blue is open, black is closed. from is where the arm was, for the moving picture.
const leverIcon = (at, from) => { const arm = (deg, c) => `<g class="${c}" style="--to:${deg}deg;--from:${from ? LEVER[from].turn : deg}deg"><path d="M38 25H57" stroke="var(--rim)" stroke-width="13" stroke-linecap="round"/><path d="M38 25H57" stroke="var(--arm)" stroke-width="7.5" stroke-linecap="round"/></g>`; return `<svg viewBox="2 2 62 54" aria-hidden="true"><path d="M14 13L16 5H36L38 13Z" fill="#dfe5ea" stroke="#17120c" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 14H39L37 54H15Z" fill="var(--body)"/>${from ? arm(LEVER[from].turn, 'arm ghost') : ''}${arm(LEVER[at].turn, 'arm')}</svg>`; };

const SIDES = ['left', 'right', 'back'], AGAIN = 'Left, right and back.';
const ORIGINAL = [
  { big: '#7', name: 'Whole head', say: 'Pick it out. Start at the edges, push against the grain, all over.', lever: CLOSED, brief: 'Whole head. Pick it out, push against the grain.',
    check: 'One even length all over', views: ['left', 'right', 'back', 'front'], crop: 'full' },
  { big: '#4', name: 'Sideburns and neck', say: 'Start at the bottom edge. Stop at the line. Flick out.', lever: CLOSED, brief: 'Start at the bottom edge. Stop at the line, flick out.',
    check: 'A clear step at the line', note: 'Do left, right and back before you change guards.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: '#2', name: 'Half a finger lower', say: 'Same start. Stop half a finger lower. Flick out.', lever: CLOSED, brief: 'Same start. Stop half a finger lower, flick out.',
    check: 'Two steps', note: 'Left, right and back.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: '#1', name: 'Half a finger lower', say: 'Same start. Half a finger lower again. Flick out.', lever: CLOSED, brief: 'Same start. Half a finger lower again, flick out.',
    check: 'Three steps', note: 'Left, right and back.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: '#0', name: 'Half a finger lower', say: 'Same start. Half a finger lower again. Flick out.', tip: '#0 (1.5 mm) is a guard. Keep it on.', lever: CLOSED, brief: 'This is a guard. Half a finger lower again, flick out.',
    check: 'Four steps', note: 'Left, right and back.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: 'No guard', name: 'Bare blade, bottom edge', say: 'Bottom edge only. Stop half a finger lower. Flick out.', tip: 'Bare blade.\nOne light pass.', lever: HALF, brief: 'Bare blade. One light pass. Half a finger lower, flick out.',
    check: 'A faint shadow at the very bottom', note: "Leave the lever there. Closed, the bare blade cuts to 0.3 mm, which can cause ingrown hairs.", views: ['left', 'right', 'back'], crop: 'near' },
  { big: 'Blend', name: 'Take out the lines', lever: CLOSED, mix: [['#5', 'top', '#7', '#4'], ['#3', 'second', '#4', '#2'], ['#1½', 'third', '#2', '#1'], ['#½', 'fourth', '#1', '#0']].map(([big, line, up, down]) => (
      { big, line, name: `Blend the ${line} line`, say: `Start just under the ${line} line. Flick out just above it.`, tip: `Between ${up} (${size(up)}) and ${down} (${size(down)})`, brief: `Start just under the ${line} line. Flick out above it.` })),
    check: 'Dark to faint shadow, no lines', views: ['left', 'right', 'back'], crop: 'near' },
  { big: 'Edger', name: 'Line up', say: 'Middle first, then corners. Stay on your natural hairline.', tip: 'Light touch.', lever: NONE, brief: 'Middle first, then corners. Light touch, on your hairline.',
    check: 'Sharp in front, soft at the neck', note: 'Leave the neck faded, with no hard line.', views: ['front', 'left', 'right'], crop: 'edgeCrop' },
  { big: 'Sponge', name: 'S-curl', say: 'Damp hair, a little curl cream, light circles one way. Top only.', lever: NONE, brief: 'Damp hair, curl cream, light circles one way. Top only.',
    check: 'Finished', views: ['left', 'right', 'back', 'front'], crop: 'full', close: 'curlCrop' },
];
// The new method: every pass is flicked out as it's cut, long guards to short, so there is no blending at the end. move marks the steps where the lever changes.
const cut = (big, name, say, lever, check, more) => ({ big, name, say, lever, check, note: AGAIN, views: SIDES, crop: 'cut', brief: say, ...more });
const NEW = [
  { ...ORIGINAL[0], move: 1 },
  cut('#5', 'Sideburns and neck', 'Push up. Start a long flick at the dashes. Never pass the line.', CLOSED, 'A little shorter, no line', { note: 'Do left, right and back before you change guards.', brief: 'Sideburns and neck. Long flick at the dashes. Never pass the line.' }),
  cut('#4', 'A little lower', 'Same start. Flick at the dashes, a little lower.', CLOSED, 'Shorter again, no line', { tip: "Too low is fine. Too high isn't." }),
  cut('#3', 'A little lower', 'Same start. Flick at the dashes, a little lower.', CLOSED, 'A soft fade, no line'),
  cut('#2', 'Lever opens here', 'Same start. Flick at the dashes, a little lower.', OPEN, 'Skin starts to show, no line', { move: 1, stays: 'It stays open for the next three guards.' }),
  cut('#1', 'Lever still open', 'Same start. Flick at the dashes, lower again.', OPEN, 'Short at the bottom, no line'),
  cut('#0', '', '', OPEN, 'Smooth, no line', { note: 'Look over the whole fade, top to bottom.', mix: [
    { name: 'Lever still open', say: 'Same start. Flick at the dashes, lower again.', brief: 'Same start. Flick at the dashes, lower again.', lever: OPEN },
    { name: 'Lever closes here', say: 'Same guard. Flick at the lowest dashes.', brief: 'Same guard. Flick at the lowest dashes.', lever: CLOSED, move: 1, stays: 'Same guard, one last pass at the very bottom.' }] }),
  ORIGINAL[7], ORIGINAL[8],
];
const CUTS = 5, BLEND = 7, EDGE = 8, CURL = 9;      // the original's five cutting lines (steps 2 to 6), then these

// A line that won't go. One row for each stop line, top to bottom: what to use first, then what to use if it's still there.
// Tried on 5,000 modelled cuts for each line (draft-blend-as-you-go/fixtable.py). The guard that left it, flicked a little past it, works best, except at the two lowest lines.
const FIXES = [[['#5', CLOSED], ['#5', CLOSED]], [['#4', CLOSED], ['#5', CLOSED]], [['#3', CLOSED], ['#4', CLOSED]], [['#2', OPEN], ['#3', OPEN]], [['#1', OPEN], ['#2', OPEN]], [['#1', OPEN], ['#1', OPEN]], [['#0', OPEN], ['#1', OPEN]]];
const linesBy = n => n < 7 ? n - 1 : FIXES.length;      // how many stop lines there are after this step

const METHODS = {
  new: { name: 'New', steps: NEW, spare: ['No guard', '#½', '#1½', '#6', '#8'], levers: [[CLOSED, 'Closed', 'Steps 1 to 4, and the last pass'], [OPEN, 'Open', 'Steps 5 to 7']], poster: 'poster-new-' },
  old: { name: 'Original', steps: ORIGINAL, spare: ['#6', '#8'], poster: 'poster-' },
};
let method = 'new', STEPS = NEW;
const useMethod = m => { method = METHODS[m] ? m : 'new'; STEPS = METHODS[method].steps; };

// Which picture shows this side after this step. Steps 0 and 1 look the same for every height. The new method's pictures have an n.
// "6b" is the original's step 6 with the top line already blended. "7a" is halfway through the new step 7.
// The neck is never lined up, so the back has no picture of its own for that step.
function picture(view, step, height) {
  if (view === 'back' && step === EDGE) step = BLEND;
  return view + '-' + (step === 0 || step === 1 ? '' : (method === 'new' ? 'n' : '') + height[0]) + step;
}
const before = (n, sub) => !sub ? n - 1 : method === 'new' ? n + 'a' : n - 1 + 'abcd'[sub];      // the picture you see while you do it

// Every guard at a glance, and where the lever goes. The bare blade is drawn as metal, so it can't pass for #0.
function guardChart() {
  const comb = mm => { const h = 7 + mm * 1.15; return `<svg viewBox="0 0 60 44" aria-hidden="true"><path d="${[0, 1, 2, 3, 4, 5].map(i => `M${8.5 + i * 8.6} 37V${(37 - h).toFixed(1)}`).join('')}" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/><rect x="4" y="33" width="52" height="10" rx="3" fill="currentColor"/></svg>`; };
  const M = METHODS[method], spare = n => M.spare.includes(n) ? ' spare' : '', blade = `<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M4 43V27${Array.from({ length: 9 }, (_, i) => `L${(4 + i * 5.78 + 1).toFixed(1)} 17L${(4 + i * 5.78 + 4).toFixed(1)} 17L${(4 + i * 5.78 + 5.78).toFixed(1)} 27`).join('')}V43Z" fill="#dfe5ea" stroke="#17120c" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  const lever = a => `<svg viewBox="0 0 60 56" aria-hidden="true"><path d="M14 13L16 5H36L38 13Z" fill="#dfe5ea" stroke="#17120c" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 14H39L37 54H15Z" fill="currentColor"/><path d="M38 25L${a}" stroke="#17120c" stroke-width="10" stroke-linecap="round"/><path d="M38 25L${a}" stroke="var(--line)" stroke-width="5.6" stroke-linecap="round"/></svg>`;
  return `<div class="chart"><div class="combs"><div class="g bare${spare('No guard')}">${blade}<b>No guard</b><span>Bare blade</span></div>` +
    Object.entries(GUARDS).map(([n, mm]) => `<div class="g${spare(n)}">${comb(parseFloat(mm))}<b>${n}</b><span>${mm}</span></div>`).join('') +
    `</div><div class="levers${M.levers ? ' two' : ''}">${M.levers ? M.levers.map(([a, n, t]) => `<div class="v ${LEVER[a].css}">${leverIcon(a)}<p><b>${n}</b><span>${t}</span></p></div>`).join('') : [['50 9', 'Closed', 'With every guard'], ['56 25', 'Halfway', 'No guard: about 1&nbsp;mm'], ['50 41', 'Open', '1.8 mm, not used']].map(([a, n, t]) => `<div class="v${n === 'Open' ? ' spare' : ''}">${lever(a)}<p><b>${n}</b><span>${t}</span></p></div>`).join('')}</div></div>`;
}

const points = d => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number), p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); return p; };

// The sponge step moves in on the top of the head: the sponge area at any height, with a little room around it.
for (const g of Object.values(LINES)) { const p = points(Object.values(g.curl).join(' ')), x = p.map(q => q[0]), y = p.map(q => q[1]), m = 40; g.curlCrop = [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) - Math.min(...x) + 2 * m, Math.max(...y) - Math.min(...y) + 2 * m]; }

const twoLines = s => { const w = s.split(' '); let best = s, size = 99; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), n = Math.max(a.length, b.length); if (n < size) { size = n; best = a + '\n' + b; } } return best; };
for (const v in FADE) for (const h in FADE[v]) LINES[v]['cut-' + h] = FADE[v][h].crop;      // the new method moves in on the part being cut
const cropFor = (s, height) => s.crop === 'cut' ? 'cut-' + height : s.crop;
const along = (d, t) => { const p = points(d); return p[Math.round(t * (p.length - 1))]; };
const xy = p => p.map(n => Math.round(n)).join(' ');

const arrow = d => `<path class="a-edge" d="${d}"/><path class="a" d="${d}"/><path class="a-run" pathLength="1" d="${d}"/>`;
const stopLine = d => `<path class="l-edge" d="${d}"/><path class="l" d="${d}"/>`;

// Push up from a to the line at b, then curve away from the head just before touching it. A blend starts just under its line and curves away just above it.
function flick([a, b, side], over) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * side, ny = ux * side, up = t => [b[0] + ux * t, b[1] + uy * t];
  const r = over ? 62 : Math.min(104, L * .48), top = over ? 44 : -20, s = up(top - r), c = up(top), e = [c[0] + nx * r * .92, c[1] + ny * r * .92], from = over ? up(-66) : a;
  return { svg: arrow(`M${xy(from)}L${xy(s)}Q${xy(c)} ${xy(e)}`), tags: [{ x: from[0], y: from[1], at: 'under', text: 'Start' }, { x: e[0], y: e[1], at: nx > 0 ? 'right' : 'left', over, text: 'Flick' }] };
}

// The new method: straight up from a to the dashes at b, then a long flick that is off the hair by the line at c.
function longFlick([a, b, c, side], fix) {
  const L = Math.hypot(c[0] - b[0], c[1] - b[1]), ux = (c[0] - b[0]) / L, uy = (c[1] - b[1]) / L, nx = -uy * side, ny = ux * side, q = [c[0] - ux * L * .2, c[1] - uy * L * .2], w = Math.max(100, L * 1.9), e = [q[0] + nx * w, q[1] + ny * w];
  return { svg: arrow(`M${xy(a)}L${xy(b)}Q${xy(q)} ${xy(e)}`), tags: [{ x: a[0], y: a[1], at: 'under', hang: fix && (nx > 0 ? 'left' : 'right'), text: 'Start' }, { x: b[0], y: b[1], at: nx > 0 ? 'right' : 'left', low: 1, text: fix ? 'Flick' : 'Flick here' }] };
}
const words = (tags, i, back) => back ? [tags[i]] : i ? [] : tags;      // one arrow has the words. The back's two arrows share them
const dashes = d => `<path class="dash-edge" d="${d}"/><path class="dash" d="${d}"/>`;
// What to cut in one pass: full shade up to the dashes, light shade where the flick eases off, then the stop line.
function passLines(p, view, height, first) {
  const g = FADE[view][height].passes[p], H = HEIGHTS[height], back = view === 'back', tags = [];
  let svg = `<path class="zone" d="${g.cut}"/><path class="zone ease" d="${g.ease}"/>` + (p === 6 ? FADE[view][height].passes[5].stop.map(d => `<path class="was opened" d="${d}"/>`).join('') : '') + g.flick.map(dashes).join('') + g.stop.map(stopLine).join('');
  g.arrow.forEach((a, i) => { const f = longFlick(a); svg += f.svg; tags.push(...words(f.tags, i, back)); });
  g.stop.forEach((d, i) => { const name = back || i ? H.neck : H.side; tags.push(first ? { line: d, name: 1, text: i ? name : 'Stop: ' + name[0].toLowerCase() + name.slice(1) } : { line: d, group: i, big: 1, mid: back || i ? 0 : 15, text: 'Stop' }); });
  return { svg, tags };
}
// Where to take out a line: the shaded strip, from half a finger under it to just past it. The other lines show faintly, to help find the right one.
function fixLines(p, view, height, count = 0) {
  const g = FADE[view][height].passes[p], back = view === 'back', tags = []; let svg = FADE[view][height].passes.slice(0, count).map((o, i) => i === p ? '' : o.stop.map(d => `<path class="other" d="${d}"/>`).join('')).join('') + `<path class="zone fixing" d="${g.mend}"/>` + g.stop.map(stopLine).join('');
  g.fix.forEach((a, i) => { const f = longFlick(a, 1); svg += f.svg; tags.push(...words(f.tags, i, back)); });
  g.stop.forEach((d, i) => tags.push({ line: d, group: i, big: 1, mid: back || i ? 0 : 15, text: 'Line' }));
  return { svg, tags };
}

// A light circle for the sponge, always the same way round.
function circle([x, y, r]) {
  const p = t => [x + r * Math.cos(t), y + r * Math.sin(t)], a = -2.2, b = a + 5.1;
  return arrow(`M${xy(p(a))}A${r} ${r} 0 1 1 ${xy(p(b))}`);
}

// Everything drawn on one photo for one step: shapes for the svg, and small labels with their spot on the photo.
function overlay(step, view, height, sub = 0) {
  const g = LINES[view], H = HEIGHTS[height], k = H.keys, tags = []; let svg = '';
  const flicks = (key, over) => g.arrow[key].forEach((a, i) => { const f = flick(a, over); svg += f.svg; if (i === (view === 'back' ? 1 : 0)) tags.push(...f.tags); });      // one arrow on each photo has the words
  if (step === 1) svg = g.push.map(arrow).join('');
  if (method === 'new' && step >= 2 && step < EDGE) return passLines(step - 2 + sub, view, height, step === 2);
  if (step >= 2 && step < 2 + CUTS) {
    const key = k[step - 2];
    svg = `<path class="zone" d="${g.zone[height][step - 2]}"/>`;
    if (step > 2) svg += g.lines[k[step - 3]].map(d => `<path class="was" d="${d}"/>`).join('');
    svg += g.lines[key].map(stopLine).join(''); flicks(key);
    g.lines[key].forEach((d, i) => step === 2 ? tags.push({ line: d, name: 1, text: i ? H.neck : 'Stop: ' + (t => t[0].toLowerCase() + t.slice(1))(view === 'back' ? H.neck : H.side) }) : tags.push({ line: d, group: i, big: 1, text: 'Stop' }));
  }
  if (step === BLEND) {
    svg = k.slice(0, 4).map((key, i) => i > sub ? g.lines[key].map(d => `<path class="was" d="${d}"/>`).join('') : '').join('') + g.lines[k[sub]].map(stopLine).join(''); flicks(k[sub], true);
  }
  if (step === EDGE) {
    svg = stopLine(g.edge[height]);
    // The numbers sit in the hair beside the line, so the corners themselves stay in view.
    const s = g.segs, spot = view === 'front' ? [[s[2], .5, 1, 0, -62], [s[2], 0, 2, -58, -46], [s[2], 1, 2, 58, -46]] : [[s[1], 0, 2, view === 'left' ? -56 : 56, -46]];
    spot.forEach(([d, t, n, dx, dy]) => { const p = along(d, t); tags.push({ x: p[0] + dx, y: p[1] + dy, big: 1, text: ['', '1st', '2nd'][n] }); });
    if (view === 'right') tags.push({ x: 560, y: 752, side: 1, text: PRIVATE.thin });
  }
  if (step === CURL) svg = `<path class="zone soft" d="${g.curl[height]}"/>` + g.rings[height].map(circle).join('');
  return { svg, tags };
}

// One photo with its drawing. fit() sets the crop once the picture has a size on screen.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function photo(view, file, label, crop, draw, dir = 'img/') {
  const [x, y, w, h] = LINES[view].full, src = window.vault ? vault.now(file) : `${dir}${file}.webp`;      // a locked photo gets its address once it's open
  return `<svg class="photo" data-view="${view}" data-crop="${crop}" role="img" aria-label="${esc(label)}"><image data-f="${file}"${src ? ` href="${src}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>${draw ? draw.svg : ''}</svg>` +
    (draw ? draw.tags.map(t => `<span class="tag${t.big ? ' big' : ''}${t.side ? ' side' : ''}${t.name ? ' name' : ''}${t.at ? ' how' : ''}" ${t.at ? `data-at="${t.at}" ` : ''}${t.over ? 'data-over ' : ''}${t.low ? 'data-low ' : ''}${t.hang ? `data-hang="${t.hang}" ` : ''}${t.line ? `data-line="${t.line}" data-group="${t.group || 0}"${t.mid ? ` data-mid="${t.mid}"` : ''}` : `data-x="${t.x}" data-y="${t.y}"`}>${esc(t.text)}</span>`).join('') : '');
}

// Page pixels in one real pixel: 1, unless the page is laid out wider than the phone (see the top of index.html).
const unit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 10;

// Show at least the important part of the photo, and as much around it as the space allows. Never a gap.
function fit(svg) {
  const u = unit(), W = (svg.clientWidth || svg.getBoundingClientRect().width) / u, H = (svg.clientHeight || svg.getBoundingClientRect().height) / u; if (!W || !H) return;
  const g = LINES[svg.dataset.view], [X, Y, FW, FH] = g.full; let [x, y, w, h] = g[svg.dataset.crop] || g.near; const cx = x + w / 2, cy = y + h / 2, A = W / H;
  if (w / h < A) w = h * A; else h = w / A;
  const s = Math.min(1, FW / w, FH / h); w *= s; h *= s;
  x = Math.min(Math.max(cx - w / 2, X), X + FW - w); y = Math.min(Math.max(cy - h / 2, Y), Y + FH - h);
  svg.setAttribute('viewBox', [x, y, w, h].map(n => n.toFixed(1)).join(' ')); svg.style.setProperty('--s', w / W);
  const tags = [...svg.parentNode.querySelectorAll('.tag')]; if (tags.length) label(svg, tags, W, H, u, p => [(p[0] - x) / w * W, (p[1] - y) / h * H]);
}

// Small labels go where they hide no line, arrow or other label. Names sit above their line. Numbers sit on it, or at its end when it is short.
function label(svg, tags, W, H, u, at) {
  const held = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi)), put = (t, r) => { t.style.left = r[0] * u + 'px'; t.style.top = r[1] * u + 'px'; };
  const over = (a, b, m) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) + m) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) + m);
  const under = (r, p) => p[0] > r[0] - 4 && p[0] < r[0] + r[2] + 4 && p[1] > r[1] - 4 && p[1] < r[1] + r[3] + 4;
  const drawn = [...svg.querySelectorAll('.l,.a')].map(el => { const L = el.getTotalLength(), p = []; for (let i = 0; i <= 40; i++) { const q = el.getPointAtLength(L * i / 40); p.push(at([q.x, q.y])); } return { d: el.getAttribute('d'), p }; });
  const taken = [...svg.parentNode.querySelectorAll('.where,figcaption')].map(e => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight].map(n => n / u));
  for (const t of tags) if (!t.dataset.line) {
    const tw = t.offsetWidth / u, th = t.offsetHeight / u, p = at([t.dataset.x, t.dataset.y]), to = t.dataset.at;
    const r = [held(p[0] - (t.classList.contains('side') ? 0 : t.dataset.hang ? t.dataset.hang === 'left' ? tw - 9 : 9 : to === 'right' ? -13 : to === 'left' ? tw + 13 : tw / 2), 6, W - tw - 6), held(p[1] - (to === 'under' ? -5 : 'low' in t.dataset ? -5 : th / 2), 6, H - th - 6), tw, th];
    if (to === 'right' && p[0] + 13 + tw > W - 6 || to === 'left' && p[0] - 13 - tw < 6) r[1] += ('over' in t.dataset ? -1 : 1) * (th / 2 + 13);      // no room beside the arrowhead: go above or below it
    if (to === 'under' && p[1] + 5 + th > H - 6) r[0] = held(p[0] - 13 - tw, 6, W - tw - 6);      // no room under the arrow: go beside it
    put(t, r); taken.push(r);
  }
  const free = tags.filter(t => t.dataset.line).map(t => {
    const own = drawn.find(l => l.d === t.dataset.line).p, name = t.classList.contains('name'), text = t.textContent.replace('\n', ' '), spots = [];
    const apart = drawn.filter(l => l.p !== own && l.p.length && svg.querySelector(`.l[d="${l.d}"]`)), meet = q => apart.reduce((s, l) => s + Math.max(0, 24 - Math.min(...l.p.map(p => Math.hypot(p[0] - q[0], p[1] - q[1])))) * 2.5, 0);   // where lines run together, a number could belong to either
    const add = (r, s, words) => {
      const x = held(r[0], 6, W - r[2] - 6), y = held(r[1], 6, H - r[3] - 6), b = [x, y, r[2], r[3]]; let cost = s + 3 * (Math.abs(x - r[0]) + Math.abs(y - r[1]));
      for (const l of drawn) { const n = l.p.filter(p => under(b, p)).length; cost += l.p === own && !name ? (n > 22 ? n * 3 : 0) : n * 14; }
      for (const o of taken) if (over(b, o, 3)) cost += 400; spots.push({ b, cost, words });
    };
    for (const words of name ? [text, twoLines(text)] : [text]) {
      t.textContent = words; const tw = t.offsetWidth / u, th = t.offsetHeight / u;
      for (let i = 0; i <= 20; i++) {
        const [px, py] = own[i * 2], s = Math.abs(i - (t.dataset.mid || 10)) * 1.6 + (words === text ? 0 : 12);
        if (name) { const x = held(px - tw / 2, 6, W - tw - 6); add([x, Math.min(...own.filter(p => p[0] > x - 8 && p[0] < x + tw + 8).map(p => p[1]), py) - th - 8, tw, th], s, words); }
        else add([px - tw / 2, py - th / 2, tw, th], s + meet(own[i * 2]), words);
      }
      if (!name) { const e = [own[0], own[40]].sort((a, b) => a[0] - b[0]); add([e[0][0] - tw - 2, e[0][1] - th / 2, tw, th], 30 + meet(e[0]), words); add([e[1][0] + 2, e[1][1] - th / 2, tw, th], 30 + meet(e[1]), words); }
    }
    return { t, spots };
  });
  // Try every combination within a group (the sideburn numbers, then the neck numbers) and keep the best.
  const groups = {}; for (const f of free) { f.spots.sort((a, b) => a.cost - b.cost); (groups[f.t.dataset.group || 0] ||= []).push(f); }
  for (const g of Object.values(groups)) {
    let low = Infinity, best = null;
    const walk = (i, cost, pick) => {
      if (cost >= low) return; if (i === g.length) { low = cost; best = pick; return; }
      for (const s of g[i].spots) { if (cost + s.cost >= low) break; walk(i + 1, pick.reduce((c, o) => c + (over(s.b, o.b, 3) ? 300 + over(s.b, o.b, 3) : 0), cost + s.cost), [...pick, s]); }
    };
    walk(0, 0, []); g.forEach((f, i) => { f.t.textContent = best[i].words; put(f.t, best[i].b); taken.push(best[i].b); });
    for (const f of free) if (!g.includes(f)) { for (const s of f.spots) for (const p of best) if (over(s.b, p.b, 3)) s.cost += 400; f.spots.sort((a, b) => a.cost - b.cost); }
  }
}
