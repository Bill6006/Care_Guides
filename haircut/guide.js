// The words, the order of the steps, and the lines and arrows drawn on each photo.
// Shared by the phone guide (index.html) and the poster (tools/poster.html).
// Positions come from lines.js, in pixels on the original photos.

const HEIGHTS = {
  low:    { name: 'Low',    side: 'Temple corner',             neck: 'Just above the earlobe', keys: ['L4', 'L2', 'L1', 'L0'] },
  medium: { name: 'Medium', side: 'Just below the top corner', neck: 'Halfway up the ear',     keys: ['M4', 'M2', 'M1', 'M0'] },
  high:   { name: 'High',   side: 'Top corner',                neck: 'Top of the ear',         keys: ['H4', 'H2', 'H1', 'H0'] },
};

const VIEWS = { left: 'Left', right: 'Right', back: 'Back', front: 'Front' };

// Words that are only for me. On my public site they're locked, like the photos.
const PRIVATE = {};

const CLOSED = 'Lever closed';      // the badge at the top of every step with a guard
const STEPS = [
  { big: '#7', name: 'Whole head', say: 'Pick it out, then push against the grain, all over.', lever: CLOSED, brief: 'Whole head. Pick it out, push against the grain.',
    check: 'One even length all over', views: ['left', 'right', 'back', 'front'], crop: 'full' },
  { big: '#4', name: 'Sideburns and neck', say: 'Sideburns and neck only. Stop at the line and flick out.', lever: CLOSED, brief: 'Sideburns and neck. Stop at the line, flick out.',
    check: 'A clear step at the line', note: 'Do left, right and back before you change guards.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: '#2', name: 'Half a finger lower', say: 'Same spots. Stop half a finger lower.', lever: CLOSED, brief: 'Same spots. Stop half a finger lower.',
    check: 'Two steps', note: 'Left, right and back.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: '#1', name: 'Half a finger lower', say: 'Same spots. Half a finger lower again.', lever: CLOSED, brief: 'Same spots. Half a finger lower again.',
    check: 'Three steps', note: 'Left, right and back.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: 'No guard', name: 'Bottom edge', say: 'Lever open, half a finger lower. Close it for the very bottom.', brief: 'Lever open, half a finger lower. Close it for the very bottom. No lever? Use ½.', tip: 'No lever? Use the ½ guard.',
    check: 'Skin at the very bottom', note: 'The lines still show. You blend them next.', views: ['left', 'right', 'back'], crop: 'near' },
  { big: 'Blend', name: 'Take out the lines', say: 'Flick over any line that shows.', lever: CLOSED, mix: [['#5', '7 and 4'], ['#3', '4 and 2'], ['#1½', '2 and 1'], ['#½', '1 and none']],
    check: 'Dark to skin, no lines', views: ['left', 'right', 'back'], crop: 'near' },
  { big: 'Edger', name: 'Line up', say: 'Middle first, then corners. Stay on your natural hairline.', brief: 'Middle first, then corners. Stay on your hairline.',
    check: 'Sharp in front, soft at the neck', note: 'Leave the neck faded, with no hard line.', views: ['front', 'left', 'right'], crop: 'edgeCrop' },
  { big: 'Sponge', name: 'S-curl', say: 'Damp hair, a little curl cream, light circles one way. Top only.', brief: 'Damp hair, curl cream, light circles one way. Top only.',
    check: 'Finished', views: ['left', 'right', 'back', 'front'], crop: 'full', close: 'curlCrop' },
];

// Which picture shows this side after this step. Steps 0 and 1 look the same for every height.
// The neck is never lined up, so the back has no picture of its own for step 7.
function picture(view, step, height) {
  if (view === 'back' && step === 7) step = 6;
  return view + '-' + (step < 2 ? '' : height[0]) + step;
}

const points = d => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number), p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); return p; };

// The sponge step moves in on the top of the head: the sponge area at any height, with a little room around it.
for (const g of Object.values(LINES)) { const p = points(Object.values(g.curl).join(' ')), x = p.map(q => q[0]), y = p.map(q => q[1]), m = 40; g.curlCrop = [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) - Math.min(...x) + 2 * m, Math.max(...y) - Math.min(...y) + 2 * m]; }

const twoLines = s => { const w = s.split(' '); let best = s, size = 99; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), n = Math.max(a.length, b.length); if (n < size) { size = n; best = a + '\n' + b; } } return best; };
const along = (d, t) => { const p = points(d); return p[Math.round(t * (p.length - 1))]; };
const xy = p => p.map(n => Math.round(n)).join(' ');

const arrow = d => `<path class="a-edge" d="${d}"/><path class="a" d="${d}"/><path class="a-run" pathLength="1" d="${d}"/>`;
const stopLine = d => `<path class="l-edge" d="${d}"/><path class="l" d="${d}"/>`;

// Push up from a to the line at b, then curve away from the head just before touching it.
function flick([a, b, side]) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * side, ny = ux * side, r = Math.min(104, L * .48), g = 20;
  const s = [b[0] - ux * (r + g), b[1] - uy * (r + g)], c = [b[0] - ux * g, b[1] - uy * g], e = [c[0] + nx * r * .92, c[1] + ny * r * .92];
  return arrow(`M${xy(a)}L${xy(s)}Q${xy(c)} ${xy(e)}`);
}

// A light circle for the sponge, always the same way round.
function circle([x, y, r]) {
  const p = t => [x + r * Math.cos(t), y + r * Math.sin(t)], a = -2.2, b = a + 5.1;
  return arrow(`M${xy(p(a))}A${r} ${r} 0 1 1 ${xy(p(b))}`);
}

// Everything drawn on one photo for one step: shapes for the svg, and small labels with their spot on the photo.
function overlay(step, view, height) {
  const g = LINES[view], H = HEIGHTS[height], k = H.keys, tags = []; let svg = '';
  if (step === 1) svg = g.push.map(arrow).join('');
  if (step >= 2 && step <= 5) {
    const key = k[step - 2];
    svg = `<path class="zone" d="${g.zone[height][step - 2]}"/>`;
    if (step > 2) svg += g.lines[k[step - 3]].map(d => `<path class="was" d="${d}"/>`).join('');
    svg += g.lines[key].map(stopLine).join('') + g.arrow[key].map(flick).join('');
    if (step === 2) g.lines[key].forEach((d, i) => tags.push({ line: d, name: 1, text: view === 'back' || i ? H.neck : H.side }));
  }
  if (step === 6) [0, 1, 2, 3].forEach(i => g.lines[k[i]].forEach((d, j) => {
    svg += `<path class="l-edge thin" d="${d}"/><path class="l thin" d="${d}"/>`; tags.push({ line: d, group: j, big: 1, text: STEPS[5].mix[i][0] });
  }));
  if (step === 7) {
    svg = stopLine(g.edge[height]);
    // The numbers sit in the hair beside the line, so the corners themselves stay in view.
    const s = g.segs, spot = view === 'front' ? [[s[2], .5, 1, 0, -62], [s[2], 0, 2, -58, -46], [s[2], 1, 2, 58, -46]] : [[s[1], 0, 2, view === 'left' ? -56 : 56, -46]];
    spot.forEach(([d, t, n, dx, dy]) => { const p = along(d, t); tags.push({ x: p[0] + dx, y: p[1] + dy, big: 1, text: String(n) }); });
    if (view === 'right') tags.push({ x: 560, y: 752, side: 1, text: PRIVATE.thin });
  }
  if (step === 8) svg = `<path class="zone soft" d="${g.curl[height]}"/>` + g.rings[height].map(circle).join('');
  return { svg, tags };
}

// One photo with its drawing. fit() sets the crop once the picture has a size on screen.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function photo(view, file, label, crop, draw, dir = 'img/') {
  const [x, y, w, h] = LINES[view].full, src = window.vault ? vault.now(file) : `${dir}${file}.webp`;      // a locked photo gets its address once it's open
  return `<svg class="photo" data-view="${view}" data-crop="${crop}" role="img" aria-label="${esc(label)}"><image data-f="${file}"${src ? ` href="${src}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>${draw ? draw.svg : ''}</svg>` +
    (draw ? draw.tags.map(t => `<span class="tag${t.big ? ' big' : ''}${t.side ? ' side' : ''}${t.name ? ' name' : ''}" ${t.line ? `data-line="${t.line}" data-group="${t.group || 0}"` : `data-x="${t.x}" data-y="${t.y}"`}>${esc(t.text)}</span>`).join('') : '');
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
    const tw = t.offsetWidth / u, th = t.offsetHeight / u, p = at([t.dataset.x, t.dataset.y]), r = [held(p[0] - (t.classList.contains('side') ? 0 : tw / 2), 6, W - tw - 6), held(p[1] - th / 2, 6, H - th - 6), tw, th];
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
        const [px, py] = own[i * 2], s = Math.abs(i - 10) * 1.6 + (words === text ? 0 : 12);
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
