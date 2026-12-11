// ==========================================
// MAIN APPLICATION — LEARN VIEW
// ==========================================

const $ = id => document.getElementById(id);
const storage = { get(k, f) { try { return JSON.parse(localStorage.getItem('sd-v2-' + k)) ?? f; } catch { return f; } }, set(k, v) { try { localStorage.setItem('sd-v2-' + k, JSON.stringify(v)); } catch {} } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The lesson stage replaces the old SVG scene; it keeps the same
// small interface (playing / replay / toggle) other files rely on.
const engine = new Stage($('stagehost'));

let completed = new Set(storage.get('completed', [])), visited = storage.get('visited', {}), openChapters = new Set([0]), current = 'request', step = 0, tab = 'learn';
let prevMetrics = { id: null, values: {} };
const currentInfo = () => catalog.find(x => x.id === current);

// Fill static icons in the markup
function paintIcons(root = document) { root.querySelectorAll('[data-icon]').forEach(el => { if (!el.firstChild) el.innerHTML = icon(el.dataset.icon, el.classList.contains('chev') ? 14 : 16, 2); }); }
$('menu-btn').innerHTML = icon('menu', 19, 2.2);

const CHAPTER_KINDS = {
  setup: 'Setup', problem: 'Problem', solution: 'Solution', technique: 'Technique',
  tradeoff: 'Trade-off', insight: 'Insight', recap: 'Recap'
};
const CALLOUTS = {
  warn: { icon: 'alert', title: 'Watch out' },
  tip: { icon: 'bulb', title: 'Good to know' },
  insight: { icon: 'sparkles', title: 'Key idea' },
  next: { icon: 'arrowRight', title: 'Coming up' }
};
const LEGEND = {
  req: 'request', res: 'response', slow: 'slow request', queue: 'waiting', heavy: 'heavy request',
  mine: 'Alice’s request', write: 'write', kill: 'invalidate', msg: 'message', poison: 'poison message',
  push: 'server push', empty: 'empty response', retry: 'retry', telemetry: 'telemetry', attack: 'attacker',
  ping: 'health check', fail: 'failed request'
};

// ---------- sidebar ----------
function folderIcon(color) { return `<svg class="folder" width="20" height="16" viewBox="0 0 20 16" aria-hidden="true"><path d="M1 3a2 2 0 0 1 2-2h4.3l2 2.2H17a2 2 0 0 1 2 2V13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="${color}" stroke="#1d1b18" stroke-opacity=".35"/></svg>`; }
function drawSidebar() {
  $('chapters').innerHTML = chapters.map(([name, color, items], i) => {
    const open = openChapters.has(i), done = items.filter(([id]) => completed.has(id)).length;
    return `<div class="chapter ${open ? 'is-open' : ''}">
      <button class="chapterhead" data-chapter="${i}" aria-expanded="${open}">${icon(open ? 'chevronDown' : 'chevronRight', 14, 2.2, 'chev')}${folderIcon(color)}<span>${String(i + 1).padStart(2, '0')}. ${esc(name)}</span><small>${done}/${items.length}</small></button>
      ${open ? `<div class="lessonlist">${items.map(([id, title]) => `<button data-lesson="${id}" class="lessonlink ${current === id ? 'active' : ''}">${completed.has(id) ? icon('circleCheck', 15, 2, 'done') : icon('file', 14, 1.6, 'mark')}<span>${esc(title)}</span></button>`).join('')}</div>` : ''}
    </div>`;
  }).join('');
  $('progresscount').textContent = `${completed.size} / 40`;
  $('progressbody').innerHTML = `<div class="bar"><span style="width:${completed.size / 40 * 100}%"></span></div>` + chapters.map(([n, , items]) => {
    const d = items.filter(([id]) => completed.has(id)).length;
    return `<div class="progressrow ${d === items.length ? 'full' : ''}"><span class="check">${icon('check', 11, 3)}</span><span>${esc(n)}</span><b>${d}/${items.length}</b></div>`;
  }).join('');
}

// ---------- main render ----------
function render() {
  const info = currentInfo(), lesson = lessons[current];
  openChapters.add(info.ci);
  drawSidebar();
  $('breadcrumb').innerHTML = `<span>${String(info.ci + 1).padStart(2, '0')}. ${esc(info.chapter)}</span><span class="sep">/</span><span>Lesson ${info.i + 1} of ${info.total}</span>`;
  $('lessonname').textContent = info.title;
  document.title = info.title + ' · System Design';
  if (!lesson) { $('intro').textContent = 'This lesson is not available.'; return; }
  $('intro').textContent = lesson.summary;
  const lvl = lesson.level[0].toUpperCase() + lesson.level.slice(1);
  $('badges').innerHTML = `<span class="b-time">${icon('clock', 13, 2)}${lesson.minutes} min</span><span class="b-level">${icon('signal', 13, 2)}${lvl}</span><span class="b-steps">${icon('listOrdered', 13, 2)}${lesson.steps.length} steps</span>`;

  step = Math.max(0, Math.min(lesson.steps.length - 1, step));
  const s = lesson.steps[step], last = step === lesson.steps.length - 1;
  visited[current] = [...new Set([...(visited[current] || []), step])];
  storage.set('visited', visited);
  if (last && !completed.has(current)) { completed.add(current); storage.set('completed', [...completed]); drawSidebar(); }

  // HUD metrics
  const changedFrom = prevMetrics.id === current ? prevMetrics.values : null;
  $('metrics').innerHTML = (lesson.metrics || []).map(k => {
    const def = METRICS[k] || { label: k, icon: 'activity', fmt: v => v };
    const v = s.metrics ? s.metrics[k] : undefined;
    const shown = v === undefined || v === null ? (k === 'p95' && v === null ? def.fmt(null) : '—') : v === '?' ? '?' : def.fmt(v);
    const level = v === undefined || v === '?' || !def.level ? 'none' : def.level(v);
    const changed = changedFrom && changedFrom[k] !== v ? ' changed' : '';
    return `<div class="metric lv-${level}${changed}"><small>${icon(def.icon, 11, 2.2)}${esc(def.label)}</small><b>${esc(shown)}</b></div>`;
  }).join('');
  prevMetrics = { id: current, values: { ...(s.metrics || {}) } };

  // Legend
  $('legend').innerHTML = (lesson.legend || ['req', 'res']).map(item => {
    const [k, label] = Array.isArray(item) ? item : [item, LEGEND[item]];
    return `<span><i class="lg lg--${k}">${k === 'fail' ? '×' : ''}</i>${esc(label || LEGEND[k] || k)}</span>`;
  }).join('') + '<i class="response-legend" hidden></i>';

  // Stage
  engine.render(s.scene || {});
  engine.playing = true; setPauseLabel(true);

  // Guide card
  $('stepcount').textContent = `STEP ${step + 1} / ${lesson.steps.length}`;
  $('tag').textContent = (CHAPTER_KINDS[s.chapter] || s.chapter).toUpperCase();
  $('tag').className = 'tag ' + s.chapter;
  $('steptitle').textContent = s.title;
  $('explanation').innerHTML = s.body.map(p => /^\s*<(ul|ol|div)/.test(p) ? p : `<p>${p}</p>`).join('');
  if (s.callout) {
    const c = CALLOUTS[s.callout.kind] || CALLOUTS.insight;
    $('callout').innerHTML = `<div class="callout callout--${s.callout.kind}"><span class="callout__icon">${icon(c.icon, 15, 2)}</span><div><b>${c.title}</b><p>${s.callout.text}</p></div></div>`;
  } else $('callout').innerHTML = '';
  $('changes').innerHTML = s.changes && s.changes.length ? '<div class="changehead">WHAT CHANGED</div>' + s.changes.map(ch => {
    const m = /^([+~−-])\s*(.*)$/.exec(ch) || [null, '~', ch];
    const kind = m[1] === '+' ? 'add' : m[1] === '~' ? 'mod' : 'del';
    return `<div class="change change--${kind}"><span>${icon(kind === 'add' ? 'plus' : kind === 'del' ? 'minus' : 'tilde', 10, 3)}</span>${esc(m[2])}</div>`;
  }).join('') : '';
  $('stepbody').scrollTop = 0;

  // Navigation buttons
  $('back').disabled = step === 0;
  const idx = catalog.findIndex(x => x.id === current), nextLesson = catalog[idx + 1];
  const label = last ? (nextLesson ? nextLesson.title : 'Course complete') : 'Next: ' + lesson.steps[step + 1].short;
  $('next').innerHTML = `<span>${esc(label)}</span>${icon(last && !nextLesson ? 'check' : 'arrowRight', 16, 2)}`;
  $('next').disabled = last && !nextLesson;

  // Timeline
  $('timelinecount').textContent = `Step ${step + 1} of ${lesson.steps.length}`;
  const seen = visited[current] || [];
  $('timeline').style.setProperty('--n', lesson.steps.length);
  $('timeline').innerHTML = `<div class="trail"><span style="width:${lesson.steps.length > 1 ? step / (lesson.steps.length - 1) * 100 : 0}%"></span></div>` + lesson.steps.map((st, i) => `<button class="tstep ${i === step ? 'active' : seen.includes(i) || i < step ? 'visited' : ''}" data-step="${i}" ${i === step ? 'aria-current="step"' : ''}><span>${i + 1}</span><span>${esc(st.short)}</span></button>`).join('');

  // Goals
  const reached = Math.max(-1, ...seen);
  $('objectives').innerHTML = (lesson.goals || []).map(g => `<label data-goal-step="${g.step}" title="Go to step ${g.step + 1}"><input type="checkbox" disabled ${reached >= g.step || completed.has(current) ? 'checked' : ''}><span>${esc(g.text)}</span></label>`).join('');
}

function setPauseLabel(playing) { $('pause').innerHTML = `${icon(playing ? 'pause' : 'play', 15, 2)}<span>${playing ? 'Pause' : 'Play'}</span>`; }
function go(id, index = 0) { if (!catalog.some(x => x.id === id)) return; setTab('learn'); const hash = `#/${id}/${index + 1}`; if (location.hash !== hash) location.hash = hash; else readHash(); }
function readHash() {
  const [, id, n] = location.hash.split('/');
  const prev = current;
  current = catalog.some(x => x.id === id) ? id : 'request';
  if (prev !== current) prevMetrics = { id: null, values: {} };
  step = Math.max(0, Math.min((lessons[current]?.steps.length || 1) - 1, (Number(n) || 1) - 1));
  render();
  closeDrawer();
}
function next() {
  const l = lessons[current]; if (!l) return;
  if (step < l.steps.length - 1) { go(current, step + 1); return; }
  const i = catalog.findIndex(x => x.id === current);
  if (catalog[i + 1]) go(catalog[i + 1].id);
}

// ---------- events ----------
$('chapters').addEventListener('click', e => {
  const c = e.target.closest('[data-chapter]'), l = e.target.closest('[data-lesson]');
  if (c) { const i = Number(c.dataset.chapter); openChapters.has(i) ? openChapters.delete(i) : openChapters.add(i); drawSidebar(); }
  if (l) go(l.dataset.lesson);
});
$('timeline').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) go(current, Number(b.dataset.step)); });
$('objectives').addEventListener('click', e => { const g = e.target.closest('[data-goal-step]'); if (g) go(current, Number(g.dataset.goalStep)); });
$('next').onclick = next;
$('back').onclick = () => { if (step > 0) go(current, step - 1); };
$('replay').onclick = () => { engine.replay(); setPauseLabel(true); };
$('pause').onclick = () => setPauseLabel(engine.toggle());
$('expand').onclick = () => {
  const c = $('canvas');
  if (document.fullscreenElement) document.exitFullscreen();
  else if (c.requestFullscreen) c.requestFullscreen().catch(() => c.classList.toggle('is-full'));
  else c.classList.toggle('is-full');
};
document.addEventListener('fullscreenchange', () => setTimeout(() => engine.fit(), 60));
window.addEventListener('hashchange', () => { setTab('learn'); readHash(); });

// Progress card expands in place
$('courseprogress').onclick = () => {
  const body = $('progressbody'), open = body.hidden;
  body.hidden = !open; $('courseprogress').setAttribute('aria-expanded', open);
  $('progresscard').classList.toggle('is-open', open);
};

// Mobile drawer
function closeDrawer() { document.documentElement.classList.remove('is-drawer'); $('menu-btn').setAttribute('aria-expanded', 'false'); }
$('menu-btn').onclick = () => { const on = document.documentElement.classList.toggle('is-drawer'); $('menu-btn').setAttribute('aria-expanded', on); };
$('drawer-backdrop').onclick = closeDrawer;

// ---------- search ----------
function search() {
  const q = $('search').value.trim().toLowerCase();
  const results = [];
  if (q) for (const c of catalog) {
    const L = lessons[c.id];
    if ((c.title + ' ' + c.chapter + ' ' + (L?.summary || '')).toLowerCase().includes(q)) results.push({ id: c.id, step: 0, title: c.title, sub: c.chapter });
    (L?.steps || []).forEach((s, i) => { if ((s.title + ' ' + s.short).toLowerCase().includes(q)) results.push({ id: c.id, step: i, title: s.title, sub: c.title + ' · step ' + (i + 1) }); });
  }
  $('searchresults').hidden = !q;
  $('searchresults').innerHTML = results.length ? results.slice(0, 14).map(r => `<button data-result="${r.id}" data-rstep="${r.step}"><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></button>`).join('') : '<p>No matching lessons.</p>';
}
$('search').oninput = search; $('search').onfocus = search;
$('searchresults').onclick = e => { const b = e.target.closest('[data-result]'); if (b) { go(b.dataset.result, Number(b.dataset.rstep)); $('search').value = ''; $('searchresults').hidden = true; } };
document.addEventListener('click', e => { if (!e.target.closest('.searchbox,#searchresults')) $('searchresults').hidden = true; });

// ---------- theme ----------
function theme(dark) { document.body.classList.toggle('dark', dark); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; $('theme').innerHTML = icon(dark ? 'sun' : 'moon', 17, 2); storage.set('dark', dark); }
$('theme').onclick = () => theme(!document.body.classList.contains('dark'));
theme(storage.get('dark', false));

// ---------- keyboard ----------
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('search').focus(); return; }
  if (e.key === 'Escape') { $('searchresults').hidden = true; closeDrawer(); }
  if (tab !== 'learn' || !lessons[current] || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || $('progressdialog').open) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); if (step > 0) go(current, step - 1); }
  if (e.code === 'Space') { e.preventDefault(); $('pause').click(); }
  if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) $('replay').click();
});

// ---------- tabs (Practice, Design Lab and Cheatsheets hook into these) ----------
function setTab(t) {
  tab = t;
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('selected', b.dataset.tab === t));
  $('learn').hidden = t !== 'learn'; $('rightpanel').hidden = t !== 'learn'; $('extra').hidden = t === 'learn';
  document.documentElement.classList.toggle('tab-extra', t !== 'learn');
  if (t !== 'learn') { engine.playing = false; setPauseLabel(false); renderExtra(t); }
  else setTimeout(() => engine.fit(), 30);
}
$('topnav').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { setTab(b.dataset.tab); if (tab === 'learn') { engine.replay(); setPauseLabel(true); } } };

// ---------- original basic extra pages (replaced by practice.js, design-lab.js and cheatsheets.js) ----------
const questions=[['A single server has reached 100% CPU. Which change is vertical scaling?',['Add a second server','Upgrade CPU and memory','Add DNS records'],1,'Vertical scaling increases resources on one machine.'],['What does a load balancer do?',['Stores all user data','Distributes requests among servers','Compiles source code'],1,'It routes traffic to suitable backend instances.'],['Where should session state live to support stateless app instances?',['Only in one app process','In shared storage or an appropriate client token','In the CPU registers'],1,'Shared state lets multiple instances handle subsequent requests.'],['What is DNS used for?',['Resolve names to network addresses','Encrypt the database','Balance CPU usage'],0,'DNS finds an address for a domain name.']];
function renderExtra(t){let el=$('extra');if(t==='practice'){el.innerHTML='<h1>Practice</h1><p>Check your understanding of the implemented lessons.</p>'+questions.map(([q,a,,],i)=>`<div class="extra-card"><b>${i+1}. ${esc(q)}</b><div>${a.map((v,j)=>`<button data-question="${i}" data-answer="${j}">${esc(v)}</button>`).join('')}</div><p id="feedback${i}" aria-live="polite"></p></div>`).join('');el.onclick=e=>{let b=e.target.closest('[data-question]');if(b){let i=+b.dataset.question,correct=+b.dataset.answer===questions[i][2];$('feedback'+i).textContent=(correct?'✓ Correct. ':'Try again. ')+questions[i][3];}};}
else if(t==='cheats'){el.onclick=null;el.innerHTML='<h1>Cheatsheets</h1><p>Quick reference for the topics currently available.</p>'+[['Request lifecycle','DNS → connection → HTTP → application → storage → response.'],['Scaling','Vertical: larger machine. Horizontal: more machines. Autoscaling: adjust capacity to demand.'],['Load balancing','Round robin cycles through instances. Health checks remove unavailable backends.'],['Stateless services','Keep state outside disposable app processes; any suitable instance can serve the next request.']].map(([h,p])=>`<div class="extra-card"><h2>${h}</h2><p>${p}</p></div>`).join('');}
else if(t==='lab'){el.innerHTML='<h1>Design Lab</h1><p>Add components, drag them into position and connect two selected components. This is a basic architecture editor.</p><div class="labtools"><button data-add="client">+ Client</button><button data-add="server">+ Server</button><button data-add="database">+ Database</button><button data-add="balancer">+ Load balancer</button><button id="connectlab">Connect selected</button><button id="clearlab">Clear</button></div><p id="labstatus">Click components to select them; drag to move them.</p><div class="labcanvas"><svg id="labsvg" viewBox="0 0 1000 480"></svg></div>';initLab();}}
let labNodes=[],labEdges=[],selected=[];
function initLab(){let svg=$('labsvg'),drag=null;function draw(){svg.replaceChildren();S('rect',{width:1000,height:480,fill:'var(--canvas)'},svg);for(let [a,b] of labEdges){let x=labNodes.find(n=>n.id===a),y=labNodes.find(n=>n.id===b);if(x&&y)S('line',{x1:x.x,y1:x.y,x2:y.x,y2:y.y,stroke:'#786e60','stroke-width':3},svg);}for(let n of labNodes){let g=drawComponent(svg,n);g.classList.add('labnode');if(selected.includes(n.id))S('circle',{cx:0,cy:0,r:75,fill:'none',stroke:'#6b934e','stroke-width':3,'stroke-dasharray':'6 5','pointer-events':'none'},g);}}function pos(e){let p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}svg.onpointerdown=e=>{let g=e.target.closest('[data-node]');if(!g)return;let n=labNodes.find(n=>n.id===g.dataset.node),p=pos(e);drag={n,dx:p.x-n.x,dy:p.y-n.y,x:p.x,y:p.y,moved:false};svg.setPointerCapture(e.pointerId);};svg.onpointermove=e=>{if(!drag)return;let p=pos(e);if(Math.hypot(p.x-drag.x,p.y-drag.y)>4)drag.moved=true;if(drag.moved){drag.n.x=Math.max(70,Math.min(930,p.x-drag.dx));drag.n.y=Math.max(75,Math.min(390,p.y-drag.dy));draw();}};svg.onpointerup=e=>{if(drag&&!drag.moved){let id=drag.n.id;if(selected.includes(id))selected=selected.filter(x=>x!==id);else selected=[...selected.slice(-1),id];$('labstatus').textContent=selected.length+' component(s) selected.';}drag=null;draw();};$('extra').onclick=e=>{let b=e.target.closest('[data-add]');if(b){let type=b.dataset.add,i=labNodes.length;labNodes.push({id:'node'+Date.now()+'-'+i,type,label:type[0].toUpperCase()+type.slice(1),x:150+i%5*170,y:140+Math.floor(i/5)%2*180,scale:.8});draw();}else if(e.target.id==='connectlab'){if(selected.length===2){if(!labEdges.some(p=>p.includes(selected[0])&&p.includes(selected[1])))labEdges.push([...selected]);selected=[];draw();$('labstatus').textContent='Connection added.';}else $('labstatus').textContent='Select two different components first.';}else if(e.target.id==='clearlab'){labNodes=[];labEdges=[];selected=[];draw();}};draw();}

// ---------- start ----------
paintIcons();
if (!location.hash) location.hash = '#/request/1';
readHash();
