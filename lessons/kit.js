// ==========================================
// LESSON KIT — small helpers for writing lessons
// ------------------------------------------
// Every lesson is plain data:
//   defineLesson(id, { summary, minutes, level, metrics, legend, goals, steps })
// A step is written compactly and normalised here:
//   { s: short label, c: chapter kind, t: title, b: [paragraphs],
//     co: [calloutKind, text], ch: ['+ added', '− removed', '~ changed'],
//     m: { metricKey: value }, sc: scene }
// ==========================================

function defineLesson(id, o) {
  lessons[id] = {
    summary: o.summary, minutes: o.minutes, level: o.level || 'beginner',
    metrics: o.metrics || [], legend: o.legend || ['req', 'res'],
    goals: (o.goals || []).map(g => Array.isArray(g) ? { text: g[0], step: g[1] } : g),
    steps: o.steps.map(st => ({
      short: st.s, chapter: st.c, title: st.t,
      body: Array.isArray(st.b) ? st.b : [st.b],
      callout: st.co ? { kind: st.co[0], text: st.co[1] } : null,
      changes: st.ch || [], metrics: st.m || null, scene: st.sc || {}
    }))
  };
}

// ---------- entity shorthands ----------
const box = (x, y, o = {}) => ({ type: 'box', x, y, ...o });
const dbx = (x, y, o = {}) => ({ type: 'db', x, y, ...o });
const laptop = (x, y, label, o = {}) => ({ type: 'device', x, y, label, ...o });
const phone = (x, y, label, o = {}) => ({ type: 'phone', x, y, label, ...o });
const crowd = (x, y, n, label, o = {}) => ({ type: 'crowd', x, y, n, label, ...o });
const queue = (x, y, n, o = {}) => ({ type: 'queue', x, y, n, ...o });
const zone = (x0, y0, x1, y1, label, tone, o = {}) => ({ type: 'zone', x0, y0, x1, y1, label, tone, ...o });
const panel = (x, y, title, lines, o = {}) => ({ type: 'panel', x, y, title, lines, ...o });
const ring = (x, y, o = {}) => ({ type: 'ring', x, y, ...o });
const docs = (x, y, o = {}) => ({ type: 'doc', x, y, ...o });
const note = (x, y, text, o = {}) => ({ type: 'note', x, y, text, ...o });
const pt = (x, y) => ({ type: 'point', x, y });
const tg = (text, tone, icon) => ({ text, tone, icon });

// ---------- links and flows ----------
const ln = (from, to, o = {}) => ({ from, to, ...o });
const fl = (route, o = {}) => ({ route: typeof route === 'string' ? route.split(' ') : route, ...o });

// ---------- scenes ----------
const dropNull = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== null && v !== undefined));
function scene(entities = {}, links = {}, flows = []) { return { entities: dropNull(entities), links: dropNull(links), flows: flows || [] }; }

// Build a new scene from an earlier one.
//   e: entity patches (object = merge or add, null = remove)
//   l: link patches (same rules)
//   f: flows (replaces the old flows when given)
function ext(base, patch = {}) {
  const out = { entities: {}, links: {}, flows: patch.f ? patch.f : (base.flows || []).slice() };
  for (const k in base.entities || {}) out.entities[k] = { ...base.entities[k] };
  for (const k in base.links || {}) out.links[k] = { ...base.links[k] };
  for (const k in patch.e || {}) {
    const v = patch.e[k];
    if (v === null) delete out.entities[k];
    else out.entities[k] = out.entities[k] && !v.type ? { ...out.entities[k], ...v } : { ...v };
  }
  for (const k in patch.l || {}) {
    const v = patch.l[k];
    if (v === null) delete out.links[k];
    else out.links[k] = out.links[k] && !v.from ? { ...out.links[k], ...v } : { ...v };
  }
  return out;
}
