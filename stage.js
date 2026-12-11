// ==========================================
// LESSON STAGE — ISOMETRIC SCENE RENDERER
// ------------------------------------------
// A scene is plain data:
//   { entities: { id: {type, x, y, ...} },
//     links:    { id: {from, to, via, heads, label, style} },
//     flows:    [ {route:[linkId...], kind, bounce, rate, speed, hold} ] }
// World units are grid cells. +x runs down-right on screen,
// +y runs up-right, z is height.
// ==========================================

const ST_NS = 'http://www.w3.org/2000/svg';
const ST_U = 22;                       // pixels per world unit
const ST_CX = 0.866 * ST_U, ST_CY = 0.5 * ST_U;

function stEl(tag, attrs = {}, parent) {
  const el = document.createElementNS(ST_NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
const stP = (x, y, z = 0) => [(x + y) * ST_CX, (x - y) * ST_CY - z * ST_U];

// Pastel block colours: [top, left side, right side]
const ST_COLORS = {
  blue:   ['#d6e5f6', '#b5cdea', '#9dbbe0'],
  yellow: ['#fde3a7', '#f4c977', '#e8b45c'],
  orange: ['#fcdcbd', '#f3ba8b', '#e7a170'],
  green:  ['#dcefd2', '#bddb9e', '#a5cd85'],
  violet: ['#e7ddf5', '#cdbdea', '#b8a5dd'],
  teal:   ['#d2ede9', '#a9d9d2', '#8ccac1'],
  red:    ['#f8d5cf', '#eeb0a6', '#e3988d'],
  pink:   ['#f6d3df', '#e8aec2', '#dc96ae'],
  olive:  ['#e9edc9', '#d3da9b', '#c0c982'],
  gray:   ['#e7e2db', '#cdc7bf', '#bab3aa'],
  white:  ['#faf5ee', '#e6ded3', '#d6ccbf']
};
const ST_TONES = {
  amber: '#fbe5bd', green: '#dcefd2', red: '#f8d5cf', violet: '#e7ddf5',
  blue: '#d6e5f6', gray: '#ece6dd', teal: '#d2ede9', none: '#fbf7f1'
};
// Packet colours per traffic kind
const ST_KINDS = {
  req:    { fill: '#f2b37a' },
  res:    { fill: '#a9d48f' },
  slow:   { fill: '#e8a33a' },
  queue:  { fill: '#e8a33a' },
  retry:  { fill: '#e8a33a' },
  heavy:  { fill: '#e8834d', r: 7.5 },
  mine:   { fill: '#7fb0e6' },
  write:  { fill: '#b49be3' },
  telemetry: { fill: '#b49be3' },
  kill:   { fill: '#e5534b' },
  msg:    { fill: '#f1cf5b' },
  poison: { fill: '#a83a58' },
  attack: { fill: '#a83a58' },
  push:   { fill: '#5fc2b4' },
  empty:  { fill: 'none', ring: '#a69d91' },
  ping:   { fill: 'none', ring: '#5fae57' },
  fail:   { fill: '#f2b37a', fail: true }
};
const ST_BOX_DEFAULT = { w: 2.2, h: 2.3 };

class Stage {
  constructor(host) {
    this.host = host;
    this.svg = stEl('svg', { class: 'stage-svg', role: 'img', 'aria-label': 'Animated system diagram', preserveAspectRatio: 'xMidYMid meet' }, host);
    this.playing = true;
    this.t = 0;
    this.last = null;
    this.packets = [];
    this.prevIds = new Set();
    this.tick = this.tick.bind(this);
    requestAnimationFrame(this.tick);
    new ResizeObserver(() => this.fit()).observe(host);
  }

  // ---------- public API ----------
  render(scene = {}) {
    const entities = scene.entities || {};
    const links = scene.links || {};
    const flows = scene.flows || [];
    this.svg.replaceChildren();
    this.packets = [];
    this.root = stEl('g', {}, this.svg);
    const L = {
      zones: stEl('g', {}, this.root), links: stEl('g', {}, this.root),
      packets: stEl('g', {}, this.root), ents: stEl('g', {}, this.root),
      over: stEl('g', {}, this.root), labels: stEl('g', {}, this.root)
    };
    this.ents = entities;
    const ids = Object.keys(entities);
    const fresh = new Set(ids.filter(id => !this.prevIds.has(id)));
    // Zones first, then everything else sorted by depth
    ids.filter(id => entities[id].type === 'zone').forEach(id => this.drawZone(L.zones, entities[id]));
    const paths = {};
    for (const id in links) paths[id] = this.drawLink(L.links, L.labels, links[id]);
    ids.filter(id => entities[id].type !== 'zone')
      .sort((a, b) => this.depth(entities[a]) - this.depth(entities[b]))
      .forEach(id => {
        const g = stEl('g', { class: 'ent' + (fresh.has(id) && this.prevIds.size ? ' pop' : ''), 'data-id': id }, L.ents);
        this.drawEntity(g, L.over, entities[id]);
      });
    flows.forEach(f => this.makeFlow(L.packets, f, paths));
    this.prevIds = new Set(ids);
    this.t = 0; this.last = null;
    this.fit();
    this.update();
  }
  replay() { this.t = 0; this.last = null; this.playing = true; this.update(); this.host.querySelectorAll('.ent').forEach(e => { e.classList.remove('pop'); void e.getBBox; }); }
  toggle() { this.playing = !this.playing; this.last = null; return this.playing; }

  // ---------- geometry ----------
  depth(e) { const [, sy] = stP(e.x || 0, e.y || 0); return sy + (e.z || 0) * 0.001; }
  radius(e) {
    const s = e.scale || 1;
    switch (e.type) {
      case 'db': return (e.r || 1.7) * s * 1.15;
      case 'device': case 'phone': return 2.4 * s;
      case 'crowd': return 2.6 * s;
      case 'doc': return 1.4 * s;
      case 'queue': return 0.4;
      case 'ring': return (e.r || 6) + 0.6;
      case 'point': case 'note': case 'panel': return 0.2;
      default: return ((e.w || ST_BOX_DEFAULT.w) * s) * 1.12;
    }
  }
  resolve(p) {
    if (typeof p === 'string') { const e = this.ents[p]; return e ? [e.x, e.y] : [0, 0]; }
    if (Array.isArray(p) && typeof p[0] === 'string') {
      const a = this.ents[p[0]], b = this.ents[p[1]];
      return [a ? a.x : 0, b ? b.y : 0];
    }
    return p;
  }

  // ---------- links ----------
  drawLink(layer, labelLayer, l) {
    const A = this.ents[l.from], B = this.ents[l.to];
    if (!A || !B) return null;
    let pts = [[A.x, A.y], ...(l.via || []).map(v => this.resolve(v)), [B.x, B.y]];
    // trim the ends so lines start and stop at the edge of each block
    const trim = (p, q, r) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, k = Math.min(r, d * 0.45) / d; return [p[0] + dx * k, p[1] + dy * k]; };
    pts[0] = trim(pts[0], pts[1], this.radius(A) + (l.gapA || 0));
    pts[pts.length - 1] = trim(pts[pts.length - 1], pts[pts.length - 2], this.radius(B) + (l.gapB || 0));
    const scr = pts.map(p => stP(p[0], p[1], l.z || 0));
    const d = 'M' + scr.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const style = l.style || 'solid';
    const cls = 'lk lk--' + style + (l.tone ? ' lk--' + l.tone : '');
    const path = stEl('path', { d, class: cls }, layer);
    const heads = l.heads || 'end';
    if (style !== 'off') {
      if (heads === 'end' || heads === 'both') this.arrowHead(layer, scr[scr.length - 2], scr[scr.length - 1], cls);
      if (heads === 'start' || heads === 'both') this.arrowHead(layer, scr[1], scr[0], cls);
    }
    if (l.label) {
      const m = this.pointAt(scr, l.labelAt ?? 0.5);
      this.pill(labelLayer, m[0] + (l.ldx || 0), m[1] + (l.ldy || 0), l.label, { tone: l.labelTone, icon: l.labelIcon, small: true });
    }
    return scr;
  }
  arrowHead(layer, a, b, cls) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 8;
    const p1 = [b[0] - s * Math.cos(ang - 0.45), b[1] - s * Math.sin(ang - 0.45)];
    const p2 = [b[0] - s * Math.cos(ang + 0.45), b[1] - s * Math.sin(ang + 0.45)];
    stEl('path', { d: `M${p1}L${b}L${p2}`, class: cls + ' lk-head' }, layer);
  }
  pointAt(scr, f) {
    const segs = []; let total = 0;
    for (let i = 1; i < scr.length; i++) { const d = Math.hypot(scr[i][0] - scr[i - 1][0], scr[i][1] - scr[i - 1][1]); segs.push(d); total += d; }
    let want = total * f;
    for (let i = 0; i < segs.length; i++) {
      if (want <= segs[i] || i === segs.length - 1) { const k = segs[i] ? Math.min(1, want / segs[i]) : 0; return [scr[i][0] + (scr[i + 1][0] - scr[i][0]) * k, scr[i][1] + (scr[i + 1][1] - scr[i][1]) * k]; }
      want -= segs[i];
    }
    return scr[0];
  }

  // ---------- flows (moving packets) ----------
  makeFlow(layer, f, paths) {
    let pts = [];
    for (const id of f.route || []) {
      let p = paths[id]; if (!p) continue; p = p.slice();
      if (pts.length) {
        const end = pts[pts.length - 1];
        const dS = Math.hypot(p[0][0] - end[0], p[0][1] - end[1]);
        const dE = Math.hypot(p[p.length - 1][0] - end[0], p[p.length - 1][1] - end[1]);
        if (dE < dS) p.reverse();
        pts = pts.concat(p.slice(1));
      } else pts = p;
    }
    if (f.reverse) pts = pts.slice().reverse();
    if (pts.length < 2) return;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const len = lens[lens.length - 1];
    const T = Math.max(0.6, len / (120 * (f.speed || 1)));
    const hold = f.hold || (f.bounce ? 0.15 : 0);
    const period = (f.bounce ? 2 * T : T) + hold;
    const n = Math.max(1, Math.min(28, Math.round((f.rate || 1) * period)));
    const kind = ST_KINDS[f.kind || 'req'] || ST_KINDS.req;
    const back = ST_KINDS[f.back || 'res'] || ST_KINDS.res;
    for (let i = 0; i < n; i++) {
      const r = kind.r || 5.2;
      const dot = stEl('circle', { r, class: 'pk', fill: kind.fill, stroke: kind.ring || '#1d1b18', 'stroke-width': kind.ring ? 2.2 : 1.4 }, layer);
      this.packets.push({ dot, pts, lens, len, T, hold, period, phase: (i / n) * period, bounce: !!f.bounce, fail: !!(f.fail || kind.fail), kind, back, r, delay: f.delay || 0 });
    }
  }
  at(p, f) {
    const want = p.len * Math.max(0, Math.min(1, f));
    let i = 1; while (i < p.lens.length - 1 && p.lens[i] < want) i++;
    const s = p.lens[i] - p.lens[i - 1] || 1, k = (want - p.lens[i - 1]) / s;
    return [p.pts[i - 1][0] + (p.pts[i][0] - p.pts[i - 1][0]) * k, p.pts[i - 1][1] + (p.pts[i][1] - p.pts[i - 1][1]) * k];
  }
  update() {
    for (const p of this.packets) {
      let tau = this.t - p.delay;
      if (tau < 0) { p.dot.setAttribute('opacity', 0); continue; }
      tau = (tau + p.phase) % p.period;
      let f, c = p.kind, op = 1, r = p.r;
      if (tau < p.T) f = tau / p.T;
      else if (p.bounce && tau < p.T + p.hold) f = 1;
      else if (p.bounce) { f = 1 - (tau - p.T - p.hold) / p.T; c = p.back; }
      else { f = 1; op = 0; }
      if (p.fail && !(p.bounce && c === p.back)) {
        if (f > 0.8) { const k = (f - 0.8) / 0.2; f = 0.8; c = ST_KINDS.kill; op = 1 - k; r = p.r + 2 * k; }
        if (p.bounce && tau >= p.T) op = 0;
      }
      const [x, y] = this.at(p, f);
      p.dot.setAttribute('cx', x.toFixed(1)); p.dot.setAttribute('cy', y.toFixed(1));
      p.dot.setAttribute('fill', c.fill); p.dot.setAttribute('stroke', c.ring || '#1d1b18');
      p.dot.setAttribute('opacity', op.toFixed(2)); p.dot.setAttribute('r', r.toFixed(1));
    }
  }
  tick(now) {
    if (this.playing) {
      if (this.last !== null) this.t += Math.min(0.08, (now - this.last) / 1000) * (Stage.speed || 1);
      this.update();
    }
    this.last = now;
    requestAnimationFrame(this.tick);
  }

  // ---------- fitting ----------
  fit() {
    if (!this.root || !this.root.getBBox) return;
    let b; try { b = this.root.getBBox(); } catch { return; }
    if (!b.width) return;
    const pad = 34, w = Math.max(b.width + pad * 2, 560), h = Math.max(b.height + pad * 2, 330);
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    this.svg.setAttribute('viewBox', `${(cx - w / 2).toFixed(0)} ${(cy - h / 2).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`);
  }

  // ---------- small parts ----------
  text(g, x, y, s, o = {}) {
    const t = stEl('text', { x, y, class: 'st-text' + (o.cls ? ' ' + o.cls : ''), 'text-anchor': o.anchor || 'middle', 'font-size': o.size || 12, 'font-weight': o.weight || 700 }, g);
    if (o.fill) t.setAttribute('fill', o.fill);
    t.textContent = s; return t;
  }
  iconAt(g, name, x, y, size = 18, o = {}) {
    const k = size / 24;
    const ig = stEl('g', { transform: `translate(${x - size / 2} ${y - size / 2}) scale(${k})`, class: 'st-icon' + (o.cls ? ' ' + o.cls : '') }, g);
    stEl('path', { d: ICONS[name] || ICONS.box, fill: 'none', stroke: o.color || 'currentColor', 'stroke-width': o.stroke || 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ig);
    return ig;
  }
  pill(g, x, y, label, o = {}) {
    const fs = o.small ? 10.5 : 11.5, h = o.small ? 20 : 23;
    const iconW = o.icon ? 15 : 0;
    const w = Math.max(28, String(label).length * fs * 0.62 + 18 + iconW);
    const gg = stEl('g', { class: 'st-pill' + (o.tone ? ' tone-' + o.tone : '') }, g);
    stEl('rect', { x: x - w / 2 + 1.5, y: y - h / 2 + 2.5, width: w, height: h, rx: h / 2, class: 'pill-shadow' }, gg);
    stEl('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, class: 'pill-bg', fill: ST_TONES[o.tone] || null }, gg);
    if (o.icon) this.iconAt(gg, o.icon, x - w / 2 + 12, y, 12, { stroke: 2.4, cls: 'pill-ic' });
    this.text(gg, x + iconW / 2, y + fs * 0.36, label, { size: fs, cls: 'pill-tx' });
    return w;
  }
  tags(over, e, topY, cx) {
    let y = topY;
    if (e.cpu !== undefined && e.cpu !== null && e.cpu >= 0) {
      y -= 16;
      const v = Math.round(e.cpu * (e.cpu <= 1 ? 100 : 1)), w = 82, h = 22;
      const g = stEl('g', { class: 'st-pill' }, over);
      stEl('rect', { x: cx - w / 2 + 1.5, y: y - h / 2 + 2.5, width: w, height: h, rx: 11, class: 'pill-shadow' }, g);
      stEl('rect', { x: cx - w / 2, y: y - h / 2, width: w, height: h, rx: 11, class: 'pill-bg' }, g);
      this.iconAt(g, 'cpu', cx - w / 2 + 12, y, 12, { stroke: 2.4, cls: 'pill-ic' });
      stEl('rect', { x: cx - 20, y: y - 3.5, width: 26, height: 7, rx: 3.5, class: 'bar-bg' }, g);
      stEl('rect', { x: cx - 20, y: y - 3.5, width: Math.max(2, 26 * Math.min(100, v) / 100), height: 7, rx: 3.5, fill: v >= 90 ? '#e5534b' : v >= 75 ? '#e8a33a' : '#7fc278' }, g);
      this.text(g, cx + 24, y + 4, v + '%', { size: 10.5 });
      y -= 12;
    }
    for (const t of (e.tags || []).slice().reverse()) {
      const tag = typeof t === 'string' ? { text: t } : t;
      y -= 14;
      this.pill(over, cx, y, tag.text, { tone: tag.tone, icon: tag.icon, small: true });
      y -= 12;
    }
  }
  floorPoly(x, y, w, d = w) { return [stP(x - w, y - d), stP(x + w, y - d), stP(x + w, y + d), stP(x - w, y + d)]; }

  // ---------- entities ----------
  drawEntity(g, over, e) {
    const fn = { box: 'drawBox', db: 'drawDb', device: 'drawDevice', phone: 'drawPhone', crowd: 'drawCrowd', queue: 'drawQueue', panel: 'drawPanel', ring: 'drawRing', doc: 'drawDoc', note: 'drawNote', point: 'drawPoint' }[e.type] || 'drawBox';
    this[fn](g, over, e);
  }
  slab(g, x, y, w, d, h = 0.45, cls = 'slab') {
    const top = [stP(x - w, y - d, h), stP(x + w, y - d, h), stP(x + w, y + d, h), stP(x - w, y + d, h)];
    const bot = [stP(x - w, y - d), stP(x + w, y - d), stP(x + w, y + d), stP(x - w, y + d)];
    stEl('path', { d: `M${top[1]}L${top[2]}L${bot[2]}L${bot[1]}Z`, class: cls + '-r' }, g);
    stEl('path', { d: `M${top[0]}L${top[1]}L${bot[1]}L${bot[0]}Z`, class: cls + '-l' }, g);
    stEl('path', { d: `M${top.join('L')}Z`, class: cls + '-t' }, g);
    return top;
  }
  drawBox(g, over, e) {
    const s = e.scale || 1, w = (e.w || ST_BOX_DEFAULT.w) * s, d = (e.d || e.w || ST_BOX_DEFAULT.w) * s, h = (e.h || ST_BOX_DEFAULT.h) * s;
    let col = ST_COLORS[e.color || 'blue'] || ST_COLORS.blue;
    if (e.dead) col = ST_COLORS.gray;
    if (e.ghost) { this.ghostBox(g, e, w, d, h); return; }
    const { x, y } = e, z0 = e.z || 0;
    const c = [[x - w, y - d], [x + w, y - d], [x + w, y + d], [x - w, y + d]];
    const T = c.map(p => stP(p[0], p[1], h + z0)), B = c.map(p => stP(p[0], p[1], z0));
    const [cx0, cy0] = stP(x, y, 0);
    if (!z0) stEl('ellipse', { cx: cx0, cy: cy0 + (w + d) * ST_CY * 0.55, rx: (w + d) * ST_CX * 0.9, ry: (w + d) * ST_CY * 0.6, class: 'shadow' }, g);
    // right face (x = +w) and left face (y = -d)
    stEl('path', { d: `M${T[1]}L${T[2]}L${B[2]}L${B[1]}Z`, fill: col[2], class: 'face' }, g);
    stEl('path', { d: `M${T[0]}L${T[1]}L${B[1]}L${B[0]}Z`, fill: col[1], class: 'face' }, g);
    stEl('path', { d: `M${T.join('L')}Z`, fill: col[0], class: 'face' }, g);
    if (e.heat) {
      const op = Math.min(0.75, e.heat * 0.7);
      stEl('path', { d: `M${T[1]}L${T[2]}L${B[2]}L${B[1]}ZM${T[0]}L${T[1]}L${B[1]}L${B[0]}ZM${T.join('L')}Z`, fill: '#e5534b', opacity: op, class: 'heat' }, g);
    }
    stEl('path', { d: `M${T[0]}L${T[1]}L${T[2]}`, class: 'edge-hi' }, g);
    // glyph on the top face, label on the front
    const [tx, ty] = stP(x, y, h + z0);
    const [fx, fy] = stP(x, y - d, h * 0.48 + z0);
    const glyph = e.dead ? 'x' : (e.glyph || 'server');
    this.iconAt(g, glyph, tx, ty, 20 * Math.min(1.25, s), { stroke: e.dead ? 3 : 1.9, color: e.dead ? '#c0392b' : '#1d1b18' });
    let lines = e.label ? (Array.isArray(e.label) ? e.label : [e.label]) : [];
    let fs = (e.fs || 13) * Math.min(1.15, Math.max(0.8, s));
    const faceW = Math.abs(T[1][0] - T[0][0]) * 0.9, cw = 0.62;
    const longest = () => Math.max(0, ...lines.map(l => String(l).length));
    if (lines.length === 1 && String(lines[0]).includes(' ') && longest() * cw * fs > faceW) {
      const str = String(lines[0]), mid = str.length / 2;
      let best = -1; for (let i = 0; i < str.length; i++) if (str[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
      lines = [str.slice(0, best), str.slice(best + 1)];
    }
    if (longest() * cw * fs > faceW) fs = Math.max(8.5, faceW / (longest() * cw));
    let ly = fy - (lines.length - 1) * fs * 0.55 + (e.sub ? -4 : 2);
    lines.forEach((ln, i) => this.text(g, fx, ly + i * fs * 1.12 + fs * 0.35, ln, { size: fs, fill: '#1d1b18' }));
    if (e.sub) this.text(g, fx, ly + lines.length * fs * 1.12 + 4, e.sub, { size: fs * 0.78, weight: 600, fill: '#3b362f' });
    const tags = (e.tags || []).slice();
    if (e.dead && !tags.some(t => (t.text || t) === 'DOWN')) tags.unshift({ text: 'DOWN', tone: 'red', icon: 'alert' });
    this.tags(over, { ...e, tags }, Math.min(...T.map(p => p[1])) - 2, tx);
    if (e.badge) this.pill(over, stP(x - w, y + d * 0.2, 0)[0] - 10, stP(x - w, y + d * 0.2, 0)[1] + 18, e.badge, { small: true, icon: e.badgeIcon, tone: e.badgeTone });
  }
  ghostBox(g, e, w, d, h) {
    const { x, y } = e;
    const c = [[x - w, y - d], [x + w, y - d], [x + w, y + d], [x - w, y + d]];
    const T = c.map(p => stP(p[0], p[1], h)), B = c.map(p => stP(p[0], p[1], 0));
    stEl('path', { d: `M${T.join('L')}ZM${T[0]}L${B[0]}L${B[1]}L${B[2]}L${T[2]}M${T[1]}L${B[1]}`, class: 'ghost' }, g);
    const [fx, fy] = stP(x, y - d, h * 0.48);
    const lines = e.label ? (Array.isArray(e.label) ? e.label : [e.label]) : [];
    lines.forEach((ln, i) => this.text(g, fx, fy + i * 14, ln, { size: 12, cls: 'muted-tx' }));
    this.tags(g, e, Math.min(...T.map(p => p[1])) - 2, stP(x, y, h)[0]);
  }
  drawDb(g, over, e) {
    const s = e.scale || 1, r = (e.r || 1.7) * s, h = (e.h || 2.4) * s;
    let col = ST_COLORS[e.color || 'violet'] || ST_COLORS.violet; if (e.dead) col = ST_COLORS.gray;
    const [cx, cy] = stP(e.x, e.y, 0), rx = r * ST_U * 1.22, ry = r * ST_U * 0.7, H = h * ST_U;
    stEl('ellipse', { cx, cy: cy + 6, rx: rx * 1.1, ry: ry * 1.1, class: 'shadow' }, g);
    if (e.ghost) {
      stEl('path', { d: `M${cx - rx} ${cy - H}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - H}`, class: 'ghost' }, g);
      stEl('ellipse', { cx, cy: cy - H, rx, ry, class: 'ghost' }, g);
    } else {
      stEl('path', { d: `M${cx - rx} ${cy - H}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - H}Z`, fill: col[1], class: 'face' }, g);
      stEl('path', { d: `M${cx} ${cy + ry}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - H}H${cx}Z`, fill: col[2], opacity: .55 }, g);
      stEl('path', { d: `M${cx - rx} ${cy - H}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - H}`, class: 'face', fill: 'none' }, g);
      stEl('path', { d: `M${cx - rx} ${cy - H * 0.5}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy - H * 0.5}`, class: 'edge-hi' }, g);
      stEl('ellipse', { cx, cy: cy - H, rx, ry, fill: col[0], class: 'face' }, g);
      if (e.heat) stEl('path', { d: `M${cx - rx} ${cy - H}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - H}A${rx} ${ry} 0 0 0 ${cx - rx} ${cy - H}Z`, fill: '#e5534b', opacity: Math.min(.7, e.heat * .65) }, g);
      this.iconAt(g, e.dead ? 'x' : (e.glyph || 'database'), cx, cy - H * 0.38, 18 * Math.min(1.2, s), { stroke: e.dead ? 3 : 1.9, color: e.dead ? '#c0392b' : '#1d1b18' });
    }
    const tags = (e.tags || []).slice();
    if (e.dead) tags.unshift({ text: 'DOWN', tone: 'red', icon: 'alert' });
    this.tags(over, { ...e, tags }, cy - H - ry - 2, cx);
    if (e.label) {
      const lab = Array.isArray(e.label) ? e.label.join(' ') : e.label;
      if (e.labelBelow) this.pill(over, cx, cy + ry + 20, lab, { small: true, icon: e.labelIcon || 'database' });
      else { const pw = String(lab).length * 6.6 + 33; this.pill(over, cx + rx + pw / 2 + 6, cy - H * 0.45, lab, { small: true, icon: e.labelIcon || 'database' }); }
    }
  }
  drawDevice(g, over, e) {
    const s = e.scale || 1, { x, y } = e;
    const top = this.slab(g, x, y, 2.3 * s, 2.3 * s, 0.5);
    const [cx, cy] = stP(x, y, 0.5);
    const k = s * 1.05;
    // laptop: keyboard base and screen
    const base = [[-26, 4], [6, -12], [30, 2], [-2, 18]].map(([a, b]) => [cx + a * k, cy + b * k]);
    stEl('path', { d: `M${base.join('L')}Z`, class: 'dev-body' }, g);
    for (let i = 0; i < 3; i++) stEl('path', { d: `M${cx + (-16 + i * 6) * k} ${cy + (3 - i * 3) * k}l${18 * k} ${9 * k}`, class: 'dev-key' }, g);
    const scr = [[-26, 4], [-26, -30], [6, -46], [6, -12]].map(([a, b]) => [cx + a * k, cy + b * k]);
    stEl('path', { d: `M${scr.join('L')}Z`, class: 'dev-screen' }, g);
    const inner = [[-22, 0], [-22, -27], [2, -39], [2, -14]].map(([a, b]) => [cx + a * k, cy + b * k]);
    stEl('path', { d: `M${inner.join('L')}Z`, class: 'dev-glass' }, g);
    stEl('path', { d: `M${cx - 18 * k} ${cy - 20 * k}l${14 * k} ${-7 * k}M${cx - 18 * k} ${cy - 14 * k}l${10 * k} ${-5 * k}`, class: 'dev-line' }, g);
    if (e.label) this.pill(over, cx, stP(x + 2.3 * s, y - 2.3 * s, 0)[1] + 22, e.label, { icon: e.labelIcon || 'user', small: true });
    this.tags(over, e, cy - 50 * k, cx + 6);
  }
  drawPhone(g, over, e) {
    const s = e.scale || 1, { x, y } = e;
    this.slab(g, x, y, 2 * s, 2 * s, 0.5);
    const [cx, cy] = stP(x, y, 0.5), k = s;
    const ph = [[-10, 6], [-10, -34], [10, -44], [10, -4]].map(([a, b]) => [cx + a * k, cy + b * k]);
    stEl('path', { d: `M${ph.join('L')}Z`, class: 'dev-body' }, g);
    const sc = [[-7, 2], [-7, -30], [7, -37], [7, -6]].map(([a, b]) => [cx + a * k, cy + b * k]);
    stEl('path', { d: `M${sc.join('L')}Z`, class: 'dev-glass' }, g);
    if (e.label) this.pill(over, cx, stP(x + 2 * s, y - 2 * s, 0)[1] + 22, e.label, { icon: e.labelIcon || 'user', small: true });
    this.tags(over, e, cy - 48 * k, cx);
  }
  drawCrowd(g, over, e) {
    const s = e.scale || 1, n = Math.max(1, Math.min(16, e.n || 6)), { x, y } = e;
    const cols = Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / cols);
    const wx = Math.max(1.7, rows * 0.62 + 0.5) * s, wy = Math.max(1.7, cols * 0.62 + 0.5) * s;
    this.slab(g, x, y, wx, wy, 0.4);
    const palette = ['#a6cf86', '#f3ba8b', '#cdbdea', '#9dbbe0', '#f4c977'];
    const people = [];
    for (let i = 0; i < n; i++) { const r = i % rows, c = Math.floor(i / rows); people.push([x - wx + (r + 0.5) * (2 * wx / rows), y - wy + (c + 0.5) * (2 * wy / cols)]); }
    people.sort((a, b) => stP(...a)[1] - stP(...b)[1]).forEach(([px, py], i) => {
      const [sx, sy] = stP(px, py, 0.4), k = 0.85 * Math.min(1.1, s);
      stEl('rect', { x: sx - 5 * k, y: sy - 15 * k, width: 10 * k, height: 15 * k, rx: 4.5 * k, fill: palette[i % 5], class: 'person' }, g);
      stEl('circle', { cx: sx, cy: sy - 20 * k, r: 4.6 * k, class: 'person-head' }, g);
    });
    if (e.label) this.pill(over, stP(x + wx, y - wy)[0] + (stP(x + wx, y + wy)[0] - stP(x + wx, y - wy)[0]) * 0.5, stP(x + wx, y - wy)[1] + 22, e.label, { icon: 'users', small: true, tone: e.labelTone });
    this.tags(over, e, stP(x - wx, y + wy, 0)[1] - 26, stP(x, y)[0]);
  }
  drawQueue(g, over, e) {
    const n = e.n || 0, [dx, dy] = e.dir || [0, 1], step = e.step || 0.85, k = ST_KINDS[e.kind || 'msg'] || ST_KINDS.msg;
    const len = e.len || Math.max(n, 6) * step;
    const a = stP(e.x - dy * 0.75, e.y + dx * 0.75), b = stP(e.x + dx * len - dy * 0.75, e.y + dy * len + dx * 0.75);
    const c = stP(e.x + dx * len + dy * 0.75, e.y + dy * len - dx * 0.75), d0 = stP(e.x + dy * 0.75, e.y - dx * 0.75);
    stEl('path', { d: `M${a}L${b}L${c}L${d0}Z`, class: 'queue-bed' }, g);
    for (let i = 0; i < Math.min(n, Math.floor(len / step)); i++) {
      const [sx, sy] = stP(e.x + dx * (i + 0.5) * step, e.y + dy * (i + 0.5) * step, 0.25);
      stEl('circle', { cx: sx, cy: sy, r: 4.6, fill: (ST_KINDS[(e.kinds || [])[i]] || k).fill, class: 'q-item' }, g);
    }
    if (e.label) {
      const m = stP(e.x + dx * len * 0.5 + dy * 1.4, e.y + dy * len * 0.5 - dx * 1.4);
      const ang = Math.atan2(stP(dx, dy)[1], stP(dx, dy)[0]) * 180 / Math.PI;
      const t = this.text(over, m[0], m[1], e.label, { size: 10, cls: 'q-label' });
      t.setAttribute('transform', `rotate(${ang} ${m[0]} ${m[1]})`);
    }
  }
  drawZone(layer, e) {
    const x0 = e.x0, x1 = e.x1, y0 = e.y0, y1 = e.y1;
    const P = [stP(x0, y0), stP(x1, y0), stP(x1, y1), stP(x0, y1)];
    stEl('path', { d: `M${P.join('L')}Z`, class: 'zone' + (e.tone ? ' zone--' + e.tone : '') }, layer);
    if (e.label) {
      const m = stP(x1 - 0.8, y0 + 0.6), ang = Math.atan2(P[0][1] - P[3][1], P[0][0] - P[3][0]) * 180 / Math.PI;
      const a2 = Math.atan2(P[3][1] - P[0][1], P[3][0] - P[0][0]) * 180 / Math.PI;
      const t = this.text(layer, m[0], m[1], e.label, { size: 10, anchor: 'start', cls: 'zone-label' + (e.tone ? ' zone-label--' + e.tone : '') });
      const along = stP(x1 - 0.8, y0 + 4)[0] > m[0] ? a2 : ang;
      t.setAttribute('transform', `rotate(${a2} ${m[0]} ${m[1]})`);
    }
  }
  drawPanel(g, over, e) {
    const [ax, ay] = stP(e.x || 0, e.y || 0, e.z || 0);
    const x = ax + (e.dx || 0), y = ay + (e.dy || 0);
    const lines = e.lines || [], w = e.w || Math.max(170, Math.max((e.title || '').length * 7 + 40, ...lines.map(l => String(l).length * 6.6 + 22)));
    const hasChart = !!e.chart, h = 34 + lines.length * 17 + (hasChart ? 70 : 0) + 6;
    const gg = stEl('g', { class: 'panel' }, over);
    stEl('rect', { x: x + 2, y: y + 3, width: w, height: h, rx: 9, class: 'pill-shadow' }, gg);
    stEl('rect', { x, y, width: w, height: h, rx: 9, class: 'pill-bg' }, gg);
    if (e.icon) this.iconAt(gg, e.icon, x + 16, y + 17, 13, { stroke: 2.4, cls: 'pill-ic' });
    this.text(gg, x + (e.icon ? 28 : 12), y + 21, String(e.title || '').toUpperCase(), { size: 10, anchor: 'start', cls: 'panel-title' });
    let ly = y + 40;
    for (const raw of lines) {
      let ln = String(raw), cls = 'panel-line';
      if (ln.startsWith('= ')) { cls += ' panel-total'; ln = ln.slice(2); stEl('rect', { x: x + 6, y: ly - 12, width: w - 12, height: 17, rx: 4, class: 'panel-hl' }, gg); }
      else if (ln.startsWith('# ')) { cls += ' panel-note'; ln = ln.slice(2); }
      else if (ln.startsWith('! ')) { cls += ' panel-bad'; ln = ln.slice(2); }
      else if (ln.startsWith('+ ')) { cls += ' panel-good'; ln = ln.slice(2); }
      this.text(gg, x + 12, ly, ln, { size: 10.5, anchor: 'start', weight: 500, cls });
      ly += 17;
    }
    if (hasChart) this.chart(gg, e.chart, x + 12, ly - 4, w - 24, 60, e.marker);
  }
  chart(g, kind, x, y, w, h, marker) {
    stEl('path', { d: `M${x} ${y}V${y + h}H${x + w}`, class: 'chart-axis' }, g);
    let pts = [];
    if (kind === 'hockey') for (let i = 0; i <= 40; i++) { const u = i / 40 * 0.97; pts.push([x + u * w, y + h - Math.min(h, (0.08 + 0.05 * u / (1 - u)) * h * 0.9)]); }
    else if (kind === 'daily') for (let i = 0; i <= 48; i++) { const u = i / 48; pts.push([x + u * w, y + h - (0.25 + 0.6 * Math.pow(Math.sin(Math.PI * (u - 0.1)), 2)) * h * 0.9]); }
    else if (kind === 'pyramid') { [[1, 'e2e'], [0.6, 'integration'], [0.3, 'unit']]; }
    stEl('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), class: 'chart-line' }, g);
    if (marker !== undefined && kind === 'hockey') {
      const u = Math.min(0.97, marker), mx = x + u * w, my = y + h - Math.min(h, (0.08 + 0.05 * u / (1 - u)) * h * 0.9);
      stEl('circle', { cx: mx, cy: my, r: 5, fill: u > 0.85 ? '#e5534b' : u > 0.65 ? '#e8a33a' : '#7fc278', class: 'chart-dot' }, g);
      this.text(g, mx, y + h + 12, Math.round(marker * 100) + '% busy', { size: 9, cls: 'muted-tx' });
    }
  }
  drawRing(g, over, e) {
    const R = e.r || 6, [cx, cy] = stP(e.x, e.y);
    const rx = R * ST_U * 1.22, ry = R * ST_U * 0.7;
    stEl('ellipse', { cx, cy, rx: rx + 10, ry: ry + 6, class: 'ring-bed' }, g);
    // arcs coloured by owner
    const pos = a => [cx + rx * Math.sin(a * Math.PI / 180), cy - ry * Math.cos(a * Math.PI / 180)];
    const nodes = (e.nodes || []).slice().sort((a, b) => a.a - b.a);
    nodes.forEach((n, i) => {
      const prev = nodes[(i - 1 + nodes.length) % nodes.length];
      let a0 = prev.a, a1 = n.a; if (a1 <= a0) a1 += 360;
      const p0 = pos(a0), p1 = pos(a1), large = a1 - a0 > 180 ? 1 : 0;
      stEl('path', { d: `M${p0}A${rx} ${ry} 0 ${large} 1 ${p1}`, stroke: (ST_COLORS[n.color] || ST_COLORS.blue)[2], 'stroke-width': 7, fill: 'none', opacity: .85 }, g);
    });
    stEl('ellipse', { cx, cy, rx, ry, class: 'ring-line' }, g);
    for (const k of e.keys || []) { const [kx, ky] = pos(k.a); stEl('circle', { cx: kx, cy: ky, r: 3.6, fill: (ST_COLORS[k.color] || ST_COLORS.gray)[1], class: 'q-item' }, g); }
    for (const n of nodes) {
      const [nx, ny] = pos(n.a);
      stEl('circle', { cx: nx, cy: ny, r: n.small ? 7 : 11, fill: (ST_COLORS[n.color] || ST_COLORS.blue)[0], class: 'ring-node' + (n.dead ? ' ring-dead' : '') }, g);
      this.text(g, nx, ny + 4, n.label || '', { size: n.small ? 8 : 11 });
    }
    if (e.label) this.pill(over, cx, cy + ry + 26, e.label, { small: true, icon: 'refresh' });
    if (e.center) this.text(over, cx, cy + 4, e.center, { size: 11, cls: 'muted-tx' });
  }
  drawDoc(g, over, e) {
    const s = e.scale || 1, n = Math.min(5, e.n || 3), { x, y } = e;
    for (let i = 0; i < n; i++) {
      const h = 0.15 + i * 0.32, w = 1.3 * s, d = 1.0 * s;
      const T = [stP(x - w, y - d, h), stP(x + w, y - d, h), stP(x + w, y + d, h), stP(x - w, y + d, h)];
      stEl('path', { d: `M${T.join('L')}Z`, fill: (ST_COLORS[e.color || 'white'] || ST_COLORS.white)[i === n - 1 ? 0 : 1], class: 'face' }, g);
    }
    const [cx, cy] = stP(x, y, 0.15 + (n - 1) * 0.32);
    if (e.glyph) this.iconAt(g, e.glyph, cx, cy, 14, { stroke: 2 });
    if (e.label) this.pill(over, cx, stP(x + 1.3 * s, y - 1 * s)[1] + 20, e.label, { small: true, icon: e.labelIcon });
    this.tags(over, e, cy - 16, cx);
  }
  drawNote(g, over, e) {
    const [x, y] = stP(e.x, e.y, e.z || 0);
    this.pill(over, x + (e.dx || 0), y + (e.dy || 0), e.text, { small: !e.big, tone: e.tone, icon: e.icon });
  }
  drawPoint() {}
}
Stage.speed = 1;
