// ==========================================
// CHAPTER 6 — ARCHITECTURE
// ==========================================

// ---------- Monolith vs Microservices ----------
(() => {
  const users = crowd(0, -2, 12, 'Users');
  const mono = (o = {}) => scene({
    users, app: box(0, 9, { color: o.dead ? 'gray' : 'blue', glyph: 'boxes', label: 'Shop app', w: 3.2, h: 2.4, dead: o.dead, sub: o.sub, tags: o.tags || [] }),
    db: dbx(0, 19, { label: 'One database', labelBelow: true }), ...(o.extra || {})
  }, { ua: ln('users', 'app', { heads: 'both' }), ad: ln('app', 'db', { heads: 'both' }) }, o.f || [fl('ua ad', { bounce: true, rate: 1.2 })]);
  const SV = [['cat', 'Catalogue', 'teal', 'search'], ['cart', 'Cart', 'yellow', 'cart'], ['pay', 'Payments', 'pink', 'creditCard'], ['ship', 'Shipping', 'orange', 'send']];
  const micro = (o = {}) => {
    const e = { users, gw: box(0, 6, { color: 'yellow', glyph: 'split', label: 'Gateway', w: 1.8, h: 1.3 }), ...(o.extra || {}) };
    const l = { ug: ln('users', 'gw', { heads: 'both' }) };
    SV.forEach(([id, label, color, glyph], i) => {
      const x = -9 + i * 6, y = 13 + i * 1.2;
      e[id] = box(x, y, { scale: .6, color, glyph, label, ...((o.each || {})[id] || {}) });
      if (!o.sharedDb) e[id + 'db'] = dbx(x, y + 7, { scale: .55, label: o.noDbLabels ? undefined : label + ' DB', labelBelow: true });
      l['g' + id] = ln('gw', id, { heads: 'both' });
      l['d' + id] = ln(id, o.sharedDb ? 'shared' : id + 'db', { heads: 'both' });
    });
    if (o.sharedDb) e.shared = dbx(0, 23, { label: 'Shared database', labelBelow: true, tags: [tg('all services read each other’s tables', 'red', 'alert')] });
    Object.assign(l, o.links || {});
    return scene(e, l, o.f || [fl('ug gcat dcat', { bounce: true, rate: .6 }), fl('ug gcart dcart', { bounce: true, rate: .6, delay: .3 }), fl('ug gpay dpay', { bounce: true, rate: .4, delay: .6 }), fl('ug gship dship', { bounce: true, rate: .4, delay: .9 })]);
  };
  const s1 = mono({ sub: 'one codebase', extra: { p: panel(8, 4, 'Inside one app', ['catalogue, cart, payments,', 'shipping, accounts…', '+ one deploy, one process', '+ function calls, one DB', '+ easy to change across features'], { dx: 40, dy: -60, icon: 'boxes' }) } });
  const s2 = mono({ tags: [tg('60 engineers, one codebase', 'amber', 'users')], extra: { p: panel(8, 4, 'Growing pains', ['! every change waits for a weekly release', '! tests take 50 minutes', '! teams step on each other', '! one area needs 10× more servers'], { dx: 40, dy: -60, icon: 'alert' }) } });
  const s3 = mono({ dead: true, tags: [tg('memory leak in reviews code', 'red', 'bug')], f: [fl('ua', { kind: 'fail', rate: 1.2 })] });
  const s4 = mono({ sub: 'clear modules', extra: { p: panel(8, 4, 'Modular monolith', ['catalogue │ cart │ payments', 'each module owns its tables', 'talk only through module APIs', '+ boundaries without a network', '# often the right first step'], { dx: 40, dy: -60, icon: 'layers' }) } });
  const s5 = micro({});
  const s6 = micro({ each: { cart: { tags: [tg('deployed 14× today', 'green', 'rocket')] } } });
  const s7 = micro({ each: { ship: { dead: true } }, f: [fl('ug gcat dcat', { bounce: true, rate: .6 }), fl('ug gcart dcart', { bounce: true, rate: .6, delay: .3 }), fl('ug gpay dpay', { bounce: true, rate: .4, delay: .6 }), fl('gship', { kind: 'fail', rate: .4 })],
    extra: { n: note(10, 6, 'only shipping estimates are missing', { tone: 'green', icon: 'check', z: 2 }) } });
  const s8 = micro({ links: { c1: ln('cart', 'cat', { heads: 'both', style: 'dashed' }), c2: ln('cart', 'pay', { heads: 'both', style: 'dashed' }), c3: ln('pay', 'ship', { heads: 'both', style: 'dashed' }) },
    f: [fl('ug gcart', { bounce: true, rate: .6 }), fl('c1', { bounce: true, rate: .6, delay: .2 }), fl('c2', { bounce: true, rate: .6, delay: .4 }), fl('c3', { bounce: true, rate: .6, delay: .6, kind: 'slow' })],
    extra: { p: panel(14, 4, 'The network tax', ['function call: ~0.0001 ms', 'network call: ~1 ms, can fail', '! timeouts, retries, versions', '! no transactions across services'], { dx: 40, dy: -60, icon: 'network' }) } });
  const s9 = micro({ sharedDb: true });
  const s10 = micro({ extra: { p: panel(14, 4, 'What it costs', ['! one pipeline per service', '! monitoring, tracing, on-call', '! service discovery, gateways', '! data spread over many DBs', '# a platform team helps'], { dx: 40, dy: -60, icon: 'settings' }) } });
  const s11 = scene({ p: panel(0, 0, 'When to split', ['+ teams block each other', '+ parts scale very differently', '+ parts need different tech', '+ boundaries are well understood', '! not just because it is fashionable', '# split off one service at a time'], { dx: -150, dy: -80, icon: 'signpost' }) });
  const s12 = ext(s5, { e: { p: panel(14, 4, 'Architecture', ['start simple: a monolith', 'keep clear module boundaries', 'split when teams or scale need it', 'each service owns its data', 'pay the network and ops tax knowingly'], { dx: 40, dy: -60, icon: 'boxes' }) } });

  defineLesson('monolith', {
    summary: 'One application or many small services: how each one shapes teams, deployments and failures.',
    minutes: 13, level: 'intermediate',
    metrics: ['deploys', 'blast', 'hops', 'opsCost'],
    legend: ['req', 'res', ['slow', 'slow call'], 'fail'],
    goals: [['What a monolith gives you', 0], ['Why monoliths get hard as teams grow', 1], ['How microservices split ownership', 4], ['What microservices cost', 7], ['When splitting is worth it', 10]],
    steps: [
      { s: 'Monolith', c: 'setup', t: 'One application', sc: s1,
        b: ['The shop is one application with one database: catalogue, cart, payments and shipping all live in the same codebase and are deployed together.', 'For a small team this is the fastest way to build. Calls between features are plain function calls.'],
        m: { deploys: 1, blast: 'whole site', hops: 1, opsCost: 'low' } },
      { s: 'Growing', c: 'problem', t: 'Growing pains', sc: s2,
        b: ['Years later, 60 engineers work in the same code. Changes queue up for a shared weekly release, tests take nearly an hour, and teams keep breaking each other’s features.', 'Scaling is all-or-nothing: the whole app is copied even if only search needs more servers.'],
        m: { deploys: '1 / week', blast: 'whole site', hops: 1, opsCost: 'low' } },
      { s: 'One bug', c: 'problem', t: 'One bug, whole site', sc: s3,
        b: ['A memory leak in the reviews feature crashes the process, and with it checkout, search and everything else.', 'Everything shares one fate.'],
        ch: ['− Whole app down'], m: { deploys: '1 / week', blast: 'whole site', hops: 1, opsCost: 'low' } },
      { s: 'Modules', c: 'technique', t: 'A modular monolith first', sc: s4,
        b: ['Before splitting anything, draw boundaries inside the app: modules that own their tables and talk only through defined interfaces.', 'Many teams find this solves most of the pain, without the network.'],
        co: ['tip', 'Clear modules also make a later split much easier.'],
        ch: ['~ Code split into modules'], m: { deploys: '1 / day', blast: 'whole site', hops: 1, opsCost: 'low' } },
      { s: 'Services', c: 'solution', t: 'Microservices', sc: s5,
        b: ['With <b>microservices</b>, each area becomes its own service with its own database, owned by one team. A gateway routes requests to the right one.', 'Services talk over the network through APIs and events.'],
        ch: ['+ 4 services', '+ 4 databases', '+ Gateway'], m: { deploys: '20 / day', blast: 'one feature', hops: 4, opsCost: 'high' } },
      { s: 'Ship alone', c: 'insight', t: 'Teams ship independently', sc: s6,
        b: ['The cart team deploys 14 times today without coordinating with anyone. Each service is also scaled on its own: catalogue runs 30 copies, shipping 3.'],
        m: { deploys: '40 / day', blast: 'one feature', hops: 4, opsCost: 'high' } },
      { s: 'Isolation', c: 'insight', t: 'Failures stay contained', sc: s7,
        b: ['Shipping crashes. Users can still browse, add to cart and pay; only delivery estimates are missing.', 'This works only if callers use timeouts and fallbacks.'],
        ch: ['− Shipping down'], m: { deploys: '40 / day', blast: 'one feature', hops: 4, opsCost: 'high' } },
      { s: 'Network', c: 'tradeoff', t: 'Calls become network calls', sc: s8,
        b: ['What used to be a function call is now a network request that is thousands of times slower and can fail or time out. One page may need several hops.', 'A change that spans services needs careful coordination, and there are no transactions across databases.'],
        m: { deploys: '40 / day', blast: 'one feature', hops: 7, opsCost: 'high' } },
      { s: 'Shared DB', c: 'problem', t: 'The distributed monolith', sc: s9,
        b: ['A common mistake: split the code but keep one shared database. Services read each other’s tables, so no one can change a schema without breaking someone.', 'You get all the costs of microservices and few of the benefits.'],
        co: ['warn', 'Each service must own its data. Others ask through its API or listen to its events.'],
        m: { deploys: '1 / week', blast: 'whole site', hops: 7, opsCost: 'high' } },
      { s: 'Ops cost', c: 'tradeoff', t: 'The operations bill', sc: s10,
        b: ['Every service needs its own build pipeline, monitoring, alerts, on-call rota and security updates. Plus discovery, gateways and tracing to tie them together.', 'This is a real, ongoing cost.'],
        m: { deploys: '40 / day', blast: 'one feature', hops: 4, opsCost: 'high' } },
      { s: 'When', c: 'insight', t: 'When to split', sc: s11,
        b: ['Split when teams are blocking each other, when parts need very different scaling or technology, and when you understand the boundaries well.', 'Start with a monolith, and extract services one at a time.'],
        m: { deploys: '40 / day', blast: 'one feature', hops: 4, opsCost: 'high' } },
      { s: 'Recap', c: 'recap', t: 'Architecture in short', sc: s12,
        b: ['<ul class="takeaways"><li>Monoliths are simple and fast to start.</li><li>Modules give boundaries without a network.</li><li>Microservices let teams ship and scale independently.</li><li>Each service owns its data.</li><li>The price is network calls and operations work.</li></ul>'],
        co: ['next', 'Next: how services find each other, and the gateway in front of them.'],
        m: { deploys: '40 / day', blast: 'one feature', hops: 4, opsCost: 'high' } }
    ]
  });
})();

// ---------- Service Discovery & Gateways ----------
(() => {
  const P = (n, o = {}) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['p' + i, box(-3 + i * 3.2, 15 + i * .8, { scale: .5, color: 'pink', glyph: 'creditCard', label: (o.ips || [])[i] || 'Pay ' + (i + 1), ...((o.each || {})[i] || {}) })]));
  const mk = (o = {}) => {
    const n = o.n ?? 3;
    const e = { ord: box(0, 4, { color: 'blue', glyph: 'cart', label: 'Orders', ...(o.ord || {}) }), ...P(n, o), ...(o.extra || {}) };
    const l = {};
    for (let i = 0; i < n; i++) l['o' + i] = ln(o.via || 'ord', 'p' + i, { heads: 'both', style: ((o.each || {})[i] || {}).dead ? 'off' : 'solid' });
    if (o.via && o.via !== 'ord') l.ov = ln('ord', o.via, { heads: 'both' });
    Object.assign(l, o.links || {});
    const f = o.f || Array.from({ length: n }, (_, i) => fl([...(o.via && o.via !== 'ord' ? ['ov'] : []), 'o' + i], { bounce: true, rate: .5, delay: i * .3 }));
    return scene(e, l, f);
  };
  const s1 = mk({ n: 3, ips: ['10.0.1.7', '10.0.1.8', '10.0.1.9'], ord: { tags: [tg('config: 10.0.1.7, .8, .9', 'gray', 'fileText')] } });
  const s2 = mk({ n: 5, ips: ['10.0.1.7', '10.0.1.8', 'replaced', '10.0.3.2', '10.0.3.5'], each: { 2: { dead: true }, 3: { tags: [tg('new, unknown', 'amber', 'plus')] }, 4: { tags: [tg('new, unknown', 'amber', 'plus')] } },
    ord: { tags: [tg('config: 10.0.1.7, .8, .9', 'red', 'fileText')] }, f: [fl('o0', { bounce: true, rate: .5 }), fl('o1', { bounce: true, rate: .5 }), fl('o2', { kind: 'fail', rate: .5 })] });
  delete s2.links.o3; delete s2.links.o4;
  const regE = { reg: box(-9, 10, { color: 'violet', glyph: 'book', label: 'Registry', w: 1.7, h: 1.3, tags: [tg('payments → 4 healthy', 'violet', 'list')] }) };
  const regL = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['r' + i, ln('p' + i, 'reg', { style: 'dashed' })]));
  const s3 = mk({ n: 4, extra: regE, links: { ...regL(4), or: ln('ord', 'reg', { heads: 'both', label: 'where is payments?' }) },
    f: [0, 1, 2, 3].map(i => fl('r' + i, { kind: 'ping', rate: .4, delay: i * .2 })).concat([fl('or', { bounce: true, rate: .4 }), fl('o1', { bounce: true, rate: .6, delay: .8 })]) });
  const s4 = mk({ n: 4, each: { 2: { dead: true } }, extra: { reg: box(-9, 10, { color: 'violet', glyph: 'book', label: 'Registry', w: 1.7, h: 1.3, tags: [tg('Pay 3 missed heartbeats → removed', 'green', 'heartPulse')] }) },
    links: regL(4), f: [0, 1, 3].map(i => fl('r' + i, { kind: 'ping', rate: .5 })).concat([fl('o0', { bounce: true, rate: .5 }), fl('o1', { bounce: true, rate: .5, delay: .3 }), fl('o3', { bounce: true, rate: .5, delay: .6 })]) });
  delete s4.links.r2;
  const s5 = mk({ n: 4, extra: { dns: box(-9, 10, { color: 'teal', glyph: 'globe', label: 'Cluster DNS', w: 1.7, h: 1.3, tags: [tg('payments.svc → 10.96.0.12', 'teal', 'globe')] }), vip: box(0, 10, { scale: .6, color: 'yellow', glyph: 'split', label: 'Service IP' }) }, via: 'vip',
    links: { od: ln('ord', 'dns', { heads: 'both', style: 'dashed' }) } });
  const s6 = mk({ n: 4, ord: { tags: [tg('client picks: least busy', 'green', 'split')] }, extra: { reg: regE.reg }, links: { or: ln('ord', 'reg', { heads: 'both', style: 'dashed', label: 'cached list' }) } });
  const s7 = mk({ n: 4, extra: { sc: box(4, 6, { scale: .45, color: 'gray', glyph: 'shield', label: 'Sidecar' }) }, via: 'sc',
    links: {}, f: [fl('ov o0', { bounce: true, rate: .5 }), fl('ov o2', { bounce: true, rate: .5, delay: .4 })] });
  s7.entities.p = panel(12, 2, 'Service mesh', ['a small proxy beside each service', 'does discovery, retries, timeouts,', 'encryption and metrics', '+ same behaviour in every language', '! another moving part to run'], { dx: 40, dy: -60, icon: 'network' });
  const users = crowd(0, -4, 12, 'Apps & browsers');
  const SVC = [['cat', 'Catalogue', 'teal'], ['acc', 'Accounts', 'violet'], ['ord', 'Orders', 'blue'], ['pay', 'Payments', 'pink']];
  const edge = (o = {}) => {
    const e = { users, ...(o.gw ? { gw: box(0, 5, { color: 'yellow', glyph: 'workflow', label: 'API gateway', w: 2, h: 1.5, ...(o.gwO || {}) }) } : {}), ...(o.extra || {}) };
    const l = {};
    SVC.forEach(([id, label, color], i) => { e[id] = box(-9 + i * 6, 13 + i * 1.2, { scale: .6, color, label }); l['u' + id] = ln(o.gw ? 'gw' : 'users', id, { heads: 'both', style: o.attack && id === 'acc' && !o.gw ? 'solid' : 'solid' }); });
    if (o.gw) l.ug = ln('users', 'gw', { heads: 'both', label: o.label });
    Object.assign(l, o.links || {});
    const pre = o.gw ? ['ug'] : [];
    return scene(e, l, o.f || SVC.map(([id], i) => fl([...pre, 'u' + id], { bounce: true, rate: .5, delay: i * .25 })));
  };
  const s8 = edge({ extra: { n: note(10, 4, 'every client knows every service', { tone: 'amber', icon: 'alert', z: 2 }), p: panel(14, 10, 'Problems', ['! each service checks logins', '! each one rate-limits differently', '! internal changes break apps'], { dx: 40, dy: -40, icon: 'alert' }) } });
  const s9 = edge({ gw: true, label: 'api.shop.com', gwO: { tags: [tg('/orders → Orders', 'amber', 'signpost')] } });
  const s10 = edge({ gw: true, gwO: { tags: [tg('auth · rate limits · TLS · logs', 'green', 'shield')] }, extra: { p: panel(16, 6, 'Edge duties', ['check the login token once', 'apply rate limits', 'end TLS, compress', 'log and trace every request', '+ services focus on business logic'], { dx: 40, dy: -60, icon: 'shield' }) } });
  const s11 = edge({ gw: true, extra: { bff1: box(-6, 3, { scale: .5, color: 'yellow', glyph: 'smartphone', label: 'Mobile BFF' }), bff2: box(6, 4, { scale: .5, color: 'yellow', glyph: 'laptop', label: 'Web BFF' }) },
    gwO: { tags: [tg('backend for each frontend', 'amber', 'layers')] } });
  const s12 = edge({ gw: true, gwO: { tags: [tg('single point of failure?', 'red', 'alert')] }, extra: { p: panel(16, 6, 'Keep it thin', ['! business logic creeping in', '! one team owns the bottleneck', '+ run many copies, stateless', '+ route and protect, nothing more'], { dx: 40, dy: -60, icon: 'alert' }) } });
  const s13 = ext(s10, { e: { p: panel(16, 6, 'Discovery & gateways', ['instances come and go', 'a registry tracks healthy ones', 'DNS or client-side lookups', 'a mesh handles calls uniformly', 'a gateway guards the front door', 'keep the gateway thin'], { dx: 40, dy: -60, icon: 'signpost' }) } });

  defineLesson('discovery', {
    summary: 'How services find each other as instances come and go, and how a gateway gives outsiders one front door.',
    minutes: 13, level: 'intermediate',
    metrics: ['deadCalls', 'instances', 'lookup'],
    legend: ['req', 'res', ['ping', 'heartbeat'], 'fail'],
    goals: [['Why hard-coded addresses break', 1], ['How a service registry works', 2], ['Client-side versus server-side discovery', 4], ['What a service mesh does', 6], ['What an API gateway handles', 9]],
    steps: [
      { s: 'Fixed list', c: 'setup', t: 'A list of addresses', sc: s1,
        b: ['Orders calls Payments using a list of three IP addresses in its config file.', 'This works while the machines never change.'],
        m: { deadCalls: 0, instances: 3, lookup: 'config file' } },
      { s: 'Churn', c: 'problem', t: 'Instances come and go', sc: s2,
        b: ['In the cloud, instances are replaced constantly: autoscaling adds two, a crash replaces one with a new address.', 'Orders still calls the old list. Some calls go to a dead address; the new instances get no traffic.'],
        ch: ['+ 2 new instances', '− 1 replaced'], m: { deadCalls: 33, instances: 5, lookup: 'config file' } },
      { s: 'Registry', c: 'solution', t: 'A service registry', sc: s3,
        b: ['A <b>service registry</b> keeps a live list. Each instance registers itself on start-up and sends heartbeats; callers ask the registry “where is payments?”.', 'Consul, etcd and Kubernetes all provide this.'],
        ch: ['+ Registry', '+ Self-registration'], m: { deadCalls: 0, instances: 4, lookup: 'registry' } },
      { s: 'Removal', c: 'technique', t: 'Removing the dead', sc: s4,
        b: ['When an instance stops sending heartbeats, the registry removes it within seconds. Callers stop sending it traffic.', 'Instances that shut down cleanly deregister immediately.'],
        ch: ['− Pay 3 removed'], m: { deadCalls: 0, instances: 3, lookup: 'registry' } },
      { s: 'Server-side', c: 'technique', t: 'Discovery via DNS and a virtual IP', sc: s5,
        b: ['In <b>server-side discovery</b>, callers use a stable name such as <code>payments.svc</code>. DNS turns it into one virtual address, and the platform balances traffic across current instances.', 'Callers need no special code.'],
        co: ['tip', 'This is how Kubernetes services work.'],
        m: { deadCalls: 0, instances: 4, lookup: 'DNS name' } },
      { s: 'Client-side', c: 'technique', t: 'Client-side discovery', sc: s6,
        b: ['In <b>client-side discovery</b>, the caller fetches the instance list itself and picks one, for example the least busy.', 'Smarter balancing and one fewer hop, but every service needs the library in its language.'],
        m: { deadCalls: 0, instances: 4, lookup: 'client library' } },
      { s: 'Mesh', c: 'technique', t: 'A service mesh', sc: s7,
        b: ['A <b>service mesh</b> puts a small proxy next to every service. All calls go through these proxies, which handle discovery, balancing, retries, timeouts, encryption and metrics.', 'Every service gets the same behaviour without changing its code.'],
        co: ['warn', 'A mesh adds latency and a complex system to operate. Adopt it when you have many services.'],
        ch: ['+ Sidecar proxies'], m: { deadCalls: 0, instances: 4, lookup: 'mesh proxy' } },
      { s: 'The edge', c: 'problem', t: 'Outside clients', sc: s8,
        b: ['Mobile apps and browsers also need to reach services. If they call each service directly, every service handles logins and limits on its own, and internal changes break apps in users’ pockets.'],
        m: { deadCalls: 0, instances: 4, lookup: 'mesh proxy' } },
      { s: 'Gateway', c: 'solution', t: 'An API gateway', sc: s9,
        b: ['An <b>API gateway</b> is the one front door. Clients call <code>api.shop.com</code>; the gateway routes each path to the right service.', 'Services can be split, merged or moved without clients noticing.'],
        ch: ['+ API gateway'], m: { deadCalls: 0, instances: 4, lookup: 'mesh proxy' } },
      { s: 'Edge duties', c: 'technique', t: 'Shared work at the edge', sc: s10,
        b: ['The gateway handles cross-cutting tasks once: checking login tokens, rate limiting, TLS, request logging and tracing.', 'Services behind it focus on business logic.'],
        m: { deadCalls: 0, instances: 4, lookup: 'mesh proxy' } },
      { s: 'BFF', c: 'technique', t: 'Backend for frontend', sc: s11,
        b: ['Mobile and web screens need different data. A <b>backend for frontend</b> is a thin layer per client type that gathers data from several services into exactly what that client needs.'],
        m: { deadCalls: 0, instances: 4, lookup: 'mesh proxy' } },
      { s: 'Thin', c: 'tradeoff', t: 'Keep the gateway thin', sc: s12,
        b: ['Everything flows through the gateway, so it must be redundant and fast. Resist putting business logic in it, or it becomes a new monolith that every team waits on.'],
        co: ['warn', 'Run many stateless gateway copies behind a load balancer.'],
        m: { deadCalls: 0, instances: 4, lookup: 'mesh proxy' } },
      { s: 'Recap', c: 'recap', t: 'Discovery and gateways in short', sc: s13,
        b: ['<ul class="takeaways"><li>Instances come and go; never hard-code addresses.</li><li>A registry tracks healthy instances by heartbeat.</li><li>Discover via DNS or a client library.</li><li>A mesh makes service calls uniform.</li><li>A thin gateway guards the front door.</li></ul>'],
        co: ['next', 'Next: sagas, keeping data consistent across services.'],
        m: { deadCalls: 0, instances: 4, lookup: 'mesh proxy' } }
    ]
  });
})();

// ---------- Sagas ----------
(() => {
  const ST = [['fl', 'Flights', 'blue', 'send'], ['ho', 'Hotels', 'violet', 'key'], ['car', 'Cars', 'orange', 'flag'], ['pay', 'Payments', 'pink', 'creditCard']];
  const mk = (o = {}) => {
    const e = { u: laptop(0, -2, 'Traveller'), trip: box(0, 6, { color: o.choreo ? 'gray' : 'teal', glyph: o.choreo ? 'box' : 'workflow', label: o.choreo ? 'Trips' : 'Trip saga', w: 1.9, h: 1.4, ...(o.trip || {}) }), ...(o.extra || {}) };
    const l = { ut: ln('u', 'trip', { heads: 'both' }) };
    ST.forEach(([id, label, color, glyph], i) => {
      const st = (o.state || {})[id];
      e[id] = box(-9 + i * 6, 14 + i * 1.2, { scale: .6, color, glyph, label, dead: st === 'down', tags: st && st !== 'down' ? [tg(st, /✗|fail/.test(st) ? 'red' : /undo|cancel|refund/.test(st) ? 'amber' : /hold|lock/.test(st) ? 'gray' : 'green', /✗/.test(st) ? 'x' : /undo|cancel|refund/.test(st) ? 'undo' : /hold|lock/.test(st) ? 'lock' : 'check')] : [] });
      if (!o.choreo) l['t' + id] = ln('trip', id, { heads: 'both' });
    });
    Object.assign(l, o.links || {});
    return scene(e, l, o.f || [fl('ut', { bounce: true, rate: .4 }), ...ST.map(([id], i) => fl('t' + id, { bounce: true, rate: .4, delay: .4 + i * .4 }))]);
  };
  const s1 = mk({ state: { fl: 'seat 14C', ho: '2 nights', car: 'compact', pay: '€840' } });
  const s2 = mk({ state: { fl: 'booked ✓', ho: 'booked ✓', car: 'no cars ✗' }, f: [fl('ut', { bounce: true, rate: .4 }), fl('tfl', { bounce: true, rate: .4 }), fl('tho', { bounce: true, rate: .4, delay: .4 }), fl('tcar', { kind: 'fail', rate: .4, delay: .8 })],
    extra: { n: note(10, 4, 'flight and hotel booked, no car', { tone: 'red', icon: 'alert', z: 2 }) } });
  const s3 = mk({ trip: { label: 'Coordinator' }, state: { fl: 'locked, waiting', ho: 'locked, waiting', car: 'down', pay: 'locked, waiting' },
    extra: { p: panel(14, 4, 'Two-phase commit', ['1. prepare: can you commit?', '2. everyone yes → commit', '! locks held during the vote', '! coordinator down → stuck', '# fine inside one database'], { dx: 40, dy: -60, icon: 'lock' }) },
    f: [fl('tfl', { bounce: true, rate: .3, kind: 'slow', hold: 2 }), fl('tho', { bounce: true, rate: .3, kind: 'slow', hold: 2 }), fl('tcar', { kind: 'fail', rate: .3 }), fl('tpay', { bounce: true, rate: .3, kind: 'slow', hold: 2 })] });
  const s4 = mk({ state: { fl: '1. book', ho: '2. book', car: '3. book', pay: '4. charge' }, extra: { p: panel(14, 4, 'Saga', ['a sequence of local transactions', 'each step commits on its own', 'each step has an undo:', '  book flight ↔ cancel flight', '  charge ↔ refund'], { dx: 40, dy: -60, icon: 'workflow' }) } });
  const s5 = mk({ state: { fl: 'cancel (undo)', ho: 'cancel (undo)', car: 'no cars ✗' }, f: [fl('tcar', { kind: 'fail', rate: .4 }), fl('tho', { kind: 'retry', rate: .4, delay: .6 }), fl('tfl', { kind: 'retry', rate: .4, delay: 1.1 })],
    extra: { n: note(10, 4, 'compensate in reverse order', { tone: 'amber', icon: 'undo', z: 2 }) } });
  const s6 = mk({ state: { fl: 'booked ✓', ho: 'booked ✓', car: 'booked ✓', pay: 'charged ✓' }, trip: { tags: [tg('state: step 4 of 4, saved', 'teal', 'database')] } });
  const s7 = mk({ choreo: true, state: { fl: 'booked ✓', ho: 'booked ✓', car: 'booked ✓', pay: 'charged ✓' },
    extra: { bus: box(1, 26, { color: 'yellow', glyph: 'radio', label: 'Events', w: 2.4, d: 1.2, h: .9 }) },
    links: { tb: ln('trip', 'fl', { label: 'trip requested' }), ...Object.fromEntries(ST.map(([id]) => ['b' + id, ln(id, 'bus', { heads: 'both', style: 'dashed' })])) },
    f: [fl('ut', { bounce: true, rate: .4 }), fl('tb', { kind: 'msg', rate: .4 }), ...ST.map(([id], i) => fl('b' + id, { kind: 'msg', rate: .4, delay: .5 + i * .4 }))] });
  const s8 = mk({ state: { fl: 'booked ✓', ho: 'booked ✓', car: 'booked ✓', pay: 'pending…' }, extra: { n: note(10, 4, 'others can see a half-done trip', { tone: 'amber', icon: 'eye', z: 2 }) } });
  const s9 = mk({ state: { fl: 'held 15 min', ho: 'held 15 min', car: 'held 15 min', pay: 'charged ✓' }, extra: { p: panel(14, 4, 'Reservations', ['step 1: hold, do not confirm', 'last step: confirm all holds', 'holds expire on their own', '+ undo becomes “let it expire”'], { dx: 40, dy: -60, icon: 'hourglass' }) } });
  const s10 = mk({ state: { fl: 'cancel → retry', ho: 'cancel ✓' }, extra: { p: panel(14, 4, 'Undo must succeed', ['retry compensations until done', 'make every step idempotent', '! a refund can not “fail”', '# alert a human as a last resort'], { dx: 40, dy: -60, icon: 'refresh' }) },
    f: [fl('tfl', { kind: 'retry', rate: .6 }), fl('tho', { kind: 'retry', rate: .3 })] });
  const s11 = ext(s6, { e: { p: panel(14, 4, 'Sagas', ['no transactions across services', 'avoid long locks (2PC)', 'local steps + compensations', 'orchestrate or choreograph', 'expect visible in-between states', 'idempotent, retried steps'], { dx: 40, dy: -60, icon: 'workflow' }) } });

  defineLesson('sagas', {
    summary: 'Complete a task that spans several services, and cleanly undo the finished parts when a later step fails.',
    minutes: 12, level: 'advanced',
    metrics: ['allOrNothing', 'blocked', 'coord'],
    legend: ['req', 'res', ['retry', 'compensation'], ['msg', 'event'], 'fail'],
    goals: [['Why cross-service updates can half-succeed', 1], ['Why two-phase commit is rarely used between services', 2], ['How compensations undo steps', 4], ['Orchestration versus choreography', 6], ['How to handle in-between states', 7]],
    steps: [
      { s: 'Trip', c: 'setup', t: 'Booking a trip', sc: s1,
        b: ['Booking a holiday touches four services: Flights, Hotels, Cars and Payments. Each has its own database.', 'The traveller wants all of it or none of it.'],
        m: { allOrNothing: '—', blocked: '—', coord: 'none' } },
      { s: 'Half done', c: 'problem', t: 'A half-booked trip', sc: s2,
        b: ['Flight and hotel are booked, then Cars has no cars left. The traveller is stuck with a flight and hotel they no longer want.', 'Separate databases cannot share one transaction.'],
        m: { allOrNothing: 'no', blocked: 'none', coord: 'none' } },
      { s: '2PC', c: 'tradeoff', t: 'Two-phase commit', sc: s3,
        b: ['<b>Two-phase commit</b> asks every service to prepare and lock, then commits only if all agree.', 'But locks are held across slow network calls, and if the coordinator or one service is down, everyone waits. Between independent services it is rarely worth it.'],
        co: ['warn', 'Two-phase commit trades availability for atomicity.'],
        m: { allOrNothing: 'yes', blocked: '3 services', coord: 'coordinator' } },
      { s: 'Saga', c: 'solution', t: 'A saga', sc: s4,
        b: ['A <b>saga</b> is a sequence of local steps, each committed on its own. Every step has a matching <b>compensation</b> that undoes it: cancel the flight, refund the payment.', 'No locks are held between steps.'],
        ch: ['+ Saga with 4 steps'], m: { allOrNothing: 'eventually', blocked: 'none', coord: 'orchestrator' } },
      { s: 'Compensate', c: 'technique', t: 'Undoing on failure', sc: s5,
        b: ['Cars fails, so the saga runs compensations in reverse: cancel the hotel, then cancel the flight.', 'The end state is as if nothing was booked, even though each step was briefly real.'],
        m: { allOrNothing: 'eventually', blocked: 'none', coord: 'orchestrator' } },
      { s: 'Orchestrator', c: 'technique', t: 'An orchestrator', sc: s6,
        b: ['Here a central <b>orchestrator</b> tells each service what to do next and saves its progress after every step. If it crashes, it resumes from the saved state.', 'The whole flow is visible in one place.'],
        co: ['tip', 'Workflow engines such as Temporal provide durable orchestration.'],
        m: { allOrNothing: 'eventually', blocked: 'none', coord: 'orchestrator' } },
      { s: 'Choreography', c: 'technique', t: 'Choreography', sc: s7,
        b: ['With <b>choreography</b> there is no coordinator: each service reacts to events. Flights publishes “flight booked”, Hotels reacts and publishes “hotel booked”, and so on.', 'Loosely coupled, but the overall flow is spread across services and harder to follow.'],
        m: { allOrNothing: 'eventually', blocked: 'none', coord: 'events' } },
      { s: 'In between', c: 'problem', t: 'Visible in-between states', sc: s8,
        b: ['While a saga runs, other users can see partial results, such as a hotel room taken by a trip that will be cancelled.', 'Sagas give up isolation; the system must cope with that.'],
        m: { allOrNothing: 'eventually', blocked: 'none', coord: 'orchestrator' } },
      { s: 'Holds', c: 'technique', t: 'Hold first, confirm last', sc: s9,
        b: ['Design steps as reservations: hold a seat, hold a room, hold a car, charge, then confirm all holds.', 'Holds expire by themselves, so undoing often just means letting them lapse.'],
        m: { allOrNothing: 'eventually', blocked: 'holds expire', coord: 'orchestrator' } },
      { s: 'Undo fails', c: 'problem', t: 'When an undo fails', sc: s10,
        b: ['Compensations can fail too, for example the flight service is down. They must be retried until they succeed, so every step must be safe to repeat.', 'As a last resort, alert a person to fix it.'],
        co: ['warn', 'A saga must always be able to move forward or backward to a clean state.'],
        m: { allOrNothing: 'eventually', blocked: 'none', coord: 'orchestrator' } },
      { s: 'Recap', c: 'recap', t: 'Sagas in short', sc: s11,
        b: ['<ul class="takeaways"><li>Services cannot share a transaction.</li><li>Two-phase commit locks too much for most cases.</li><li>Sagas use local steps plus compensations.</li><li>Orchestrate centrally or choreograph with events.</li><li>Expect in-between states; retry idempotent steps.</li></ul>'],
        co: ['next', 'Next: batch and stream processing for large volumes of data.'],
        m: { allOrNothing: 'eventually', blocked: 'none', coord: 'orchestrator' } }
    ]
  });
})();

// ---------- Batch & Stream Processing ----------
(() => {
  const mk = (o = {}) => {
    const e = { app: box(-8, 0, { color: 'blue', label: 'Shop', ...(o.app || {}) }), db: dbx(-8, 9, { label: 'Production DB', labelBelow: true, ...(o.db || {}) }), ...(o.extra || {}) };
    const l = { ad: ln('app', 'db', { heads: 'both' }), ...(o.links || {}) };
    return scene(e, l, o.f || [fl('ad', { bounce: true, rate: 1.2 })]);
  };
  const dash = (x, y, title, lines, icon) => panel(x, y, title, lines, { dx: 30, dy: -40, icon: icon || 'trendingUp' });
  const s1 = mk({ db: { tags: [tg('100 M orders', 'violet', 'database')] }, extra: { a: laptop(2, 4, 'Analyst'), p: dash(4, 10, 'Question', ['revenue by country,', 'by day, for last year?'], 'search') }, links: { q: ln('a', 'db', { heads: 'both', label: 'huge query' }) },
    f: [fl('ad', { bounce: true, rate: 1 }), fl('q', { kind: 'heavy', rate: .3, bounce: true, hold: 2 })] });
  const s2 = mk({ db: { cpu: .97, heat: .6, tags: [tg('checkout slowed', 'red', 'alert')] }, extra: { a: laptop(2, 4, 'Analyst') }, links: { q: ln('a', 'db', { heads: 'both' }) },
    f: [fl('ad', { bounce: true, rate: 1, kind: 'slow', hold: 1 }), fl('q', { kind: 'heavy', rate: 1.2, bounce: true, hold: 2 })] });
  const lake = (o = {}) => ({ lake: dbx(4, 12, { label: 'Data lake', color: 'teal', labelBelow: true, ...(o.lake || {}) }), job: box(-2, 13, { scale: .6, color: 'orange', glyph: 'cpu', label: 'Nightly job', ...(o.job || {}) }), wh: dbx(10, 18, { label: 'Warehouse', color: 'yellow', labelBelow: true, scale: .85 }) });
  const s3 = mk({ extra: { ...lake(), clock: note(-2, 19, '02:00 every night', { tone: 'violet', icon: 'clock', z: 1 }) }, links: { dj: ln('db', 'job', { label: 'copy once' }), jl: ln('job', 'lake'), lw: ln('lake', 'wh') },
    f: [fl('ad', { bounce: true, rate: 1 }), fl('dj', { kind: 'heavy', rate: .4 }), fl('jl', { kind: 'heavy', rate: .4, delay: .5 }), fl('lw', { kind: 'heavy', rate: .4, delay: 1 })] });
  const workers = (x, y) => Object.fromEntries([0, 1, 2, 3].map(i => ['m' + i, box(x + (i % 2) * 3, y + Math.floor(i / 2) * 3.5 + (i % 2), { scale: .42, color: 'orange', glyph: 'cpu', label: 'Part ' + (i + 1) })]));
  const s4 = scene({ lake: dbx(-8, 0, { label: 'Data lake · 2 TB', color: 'teal', labelBelow: true }), ...workers(-1, 5), wh: dbx(10, 10, { label: 'Results', color: 'yellow', labelBelow: true, scale: .85 }),
    p: panel(12, 0, 'MapReduce idea', ['split the data into parts', 'process parts in parallel', 'combine partial results', '+ 1 machine: 20 h', '+ 100 machines: ~15 min'], { dx: 40, dy: -60, icon: 'split' }) },
    Object.fromEntries([0, 1, 2, 3].flatMap(i => [['a' + i, ln('lake', 'm' + i)], ['b' + i, ln('m' + i, 'wh')]])),
    [0, 1, 2, 3].flatMap(i => [fl('a' + i, { kind: 'heavy', rate: .5, delay: i * .15 }), fl('b' + i, { kind: 'res', rate: .5, delay: .6 + i * .15 })]));
  const s5 = mk({ extra: { ...lake(), fr: box(16, 4, { scale: .6, color: 'red', glyph: 'shield', label: 'Fraud check', tags: [tg('learns at 02:00 next day', 'red', 'clock')] }) }, links: { dj: ln('db', 'job'), jl: ln('job', 'lake'), lw: ln('lake', 'wh'), wf: ln('wh', 'fr', { style: 'dashed' }) } });
  const stream = (o = {}) => {
    const e = { app: box(-8, 0, { color: 'blue', label: 'Shop' }), log: queue(-6, 6, 8, { dir: [1, 0], len: 8, kind: 'msg', label: 'event log' }),
      sp: box(6, 9, { color: 'orange', glyph: 'zap', label: 'Stream job', w: 1.8, h: 1.4, ...(o.sp || {}) }),
      out: dbx(6, 18, { label: o.outLabel || 'Live counts', color: 'yellow', labelBelow: true, scale: .85 }), ...(o.extra || {}) };
    const l = { al: ln('app', 'log', { gapB: -.2, label: 'order placed' }), ls: ln('log', 'sp', { gapA: 8 }), so: ln('sp', 'out'), ...(o.links || {}) };
    return scene(e, l, o.f || [fl('al', { kind: 'msg', rate: 2 }), fl('ls', { kind: 'msg', rate: 2 }), fl('so', { kind: 'write', rate: 1 })]);
  };
  const s6 = stream({ extra: { fr: box(14, 4, { scale: .6, color: 'red', glyph: 'shield', label: 'Fraud check', tags: [tg('sees orders in 1 s', 'green', 'zap')] }) }, links: { sf: ln('sp', 'fr') } });
  s6.flows.push(fl('sf', { kind: 'msg', rate: 1 }));
  const s7 = stream({ sp: { tags: [tg('orders per minute, per country', 'amber', 'clock')] }, extra: { p: panel(14, 12, 'Windows', ['tumbling: 12:00–12:01, 12:01–12:02', 'sliding: last 5 min, every 10 s', 'session: until 30 min of quiet', '# streams never end, so group by time'], { dx: 40, dy: -40, icon: 'timer' }) } });
  const s8 = stream({ log: null, extra: { log: queue(-6, 6, 8, { dir: [1, 0], len: 8, kind: 'msg', kinds: ['msg', 'msg', 'mine', 'msg', 'msg', 'msg', 'msg', 'msg'], label: 'event log' }), n: note(-6, 13, 'phone was offline: event 3 min late', { tone: 'amber', icon: 'smartphone', z: 1 }) },
    sp: { tags: [tg('event time, not arrival time', 'amber', 'clock')] } });
  const s9 = stream({ sp: { tags: [tg('checkpoint every 10 s', 'green', 'database')] }, extra: { p: panel(14, 12, 'Exactly-once results', ['save state + log position together', 'crash → restore last checkpoint', 'replay events after it', '+ counts are neither lost nor doubled'], { dx: 40, dy: -40, icon: 'circleCheck' }) } });
  const s10 = stream({ sp: { tags: [tg('state: counts per user', 'violet', 'database')] }, extra: { p: panel(14, 12, 'Stateful streams', ['joins, counts, sessions need memory', 'state split by key across machines', '! state can grow large', '+ keep it in local, checkpointed stores'], { dx: 40, dy: -40, icon: 'layers' }) } });
  const s11 = scene({
    app: box(-8, 0, { color: 'blue', label: 'Shop' }), log: queue(-6, 6, 8, { dir: [1, 0], len: 8, kind: 'msg', label: 'event log' }),
    sp: box(6, 5, { scale: .7, color: 'orange', glyph: 'zap', label: 'Speed layer' }), bt: box(6, 14, { scale: .7, color: 'orange', glyph: 'cpu', label: 'Batch layer' }),
    sv: dbx(14, 10, { label: 'Serving view', color: 'yellow', labelBelow: true, scale: .8 })
  }, { al: ln('app', 'log', { gapB: -.2 }), ls: ln('log', 'sp', { gapA: 8 }), lb: ln('log', 'bt', { gapA: 8 }), s1: ln('sp', 'sv', { label: 'fast, approximate' }), s2: ln('bt', 'sv', { label: 'slow, exact' }) },
    [fl('al', { kind: 'msg', rate: 2 }), fl('ls', { kind: 'msg', rate: 2 }), fl('lb', { kind: 'heavy', rate: .4 }), fl('s1', { kind: 'write', rate: 1 }), fl('s2', { kind: 'write', rate: .3 })]);
  s11.entities.p = panel(18, 2, 'Lambda', ['two pipelines: batch + stream', '! same logic written twice'], { dx: 40, dy: -40, icon: 'split' });
  const s12 = stream({ outLabel: 'Views', extra: { p: panel(14, 12, 'Kappa', ['one stream pipeline', 'reprocess = replay the log', 'from the start with new code', '+ one codebase'], { dx: 40, dy: -40, icon: 'refresh' }) } });
  const s13 = scene({ p: panel(0, 0, 'Choosing', ['batch: reports, billing, training', '  minutes–hours late is fine', 'stream: fraud, alerts, live counts', '  seconds matter', '# many systems run both'], { dx: -150, dy: -80, icon: 'signpost' }) });
  const s14 = ext(s6, { e: { p: panel(14, 12, 'Batch & stream', ['keep analytics off production', 'batch: big, cheap, late', 'stream: continuous, fresh', 'window by event time', 'checkpoint for exact counts', 'replay the log to reprocess'], { dx: 40, dy: -40, icon: 'activity' }) } });

  defineLesson('batch-stream', {
    summary: 'Process large amounts of data either in big scheduled runs or continuously as events arrive.',
    minutes: 14, level: 'advanced',
    metrics: ['freshness', 'prodLoad', 'eventsDay', 'exact'],
    legend: ['req', 'res', ['heavy', 'bulk data'], ['msg', 'event'], 'write'],
    goals: [['Why analytics should not run on the production database', 1], ['How batch jobs split work across machines', 3], ['How stream processing keeps results fresh', 5], ['How windows and event time work', 6], ['How Lambda and Kappa architectures differ', 10]],
    steps: [
      { s: 'Questions', c: 'setup', t: 'Questions about all the data', sc: s1,
        b: ['The business wants answers across years of data: revenue per country per day, best sellers, customer trends.', 'That means scanning 100 million orders.'],
        m: { freshness: '—', prodLoad: 30, eventsDay: '2 M', exact: '—' } },
      { s: 'Prod hit', c: 'problem', t: 'Analysis slows checkout', sc: s2,
        b: ['Running these huge queries on the production database starves normal traffic. Checkout slows while the report runs.'],
        co: ['warn', 'Never run heavy analytics on the database that serves users.'],
        m: { freshness: 'live', prodLoad: 97, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Batch', c: 'solution', t: 'A nightly batch', sc: s3,
        b: ['Once a night, a <b>batch job</b> copies the day’s data into a data lake and loads it into a <b>warehouse</b> built for analysis.', 'Analysts query the warehouse; production is untouched.'],
        ch: ['+ Nightly job', '+ Data lake', '+ Warehouse'], m: { freshness: '1 day', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Parallel', c: 'technique', t: 'Split the work', sc: s4,
        b: ['Batch jobs split data into parts processed in parallel on many machines, then combine the partial results. This is the idea behind MapReduce and Spark.', 'A 20-hour job finishes in minutes.'],
        co: ['tip', 'Batch is cheap and simple: if a run fails, run it again.'],
        m: { freshness: '1 day', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Too late', c: 'problem', t: 'A day late is too late', sc: s5,
        b: ['The fraud team needs to spot suspicious orders within seconds, not tomorrow morning. Nightly batches are too slow for that.'],
        m: { freshness: '1 day', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Stream', c: 'solution', t: 'Stream processing', sc: s6,
        b: ['Every order is written as an event to a log. A <b>stream job</b> reads events continuously and updates results as each one arrives.', 'Fraud checks run within a second.'],
        ch: ['+ Event log', '+ Stream job'], m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Windows', c: 'technique', t: 'Windows', sc: s7,
        b: ['A stream never ends, so totals are grouped into <b>windows</b>: fixed minutes, sliding periods, or user sessions that end after a quiet gap.'],
        m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Late events', c: 'problem', t: 'Late events', sc: s8,
        b: ['A phone was offline and sends its order event three minutes late. Counted by arrival time, it lands in the wrong minute.', 'Use the time the event <b>happened</b>, and keep windows open a little while for stragglers.'],
        m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'approx.' } },
      { s: 'Checkpoints', c: 'technique', t: 'Surviving crashes', sc: s9,
        b: ['If a stream job crashes, it must not lose or double-count events. It regularly saves a <b>checkpoint</b>: its state plus its position in the log.', 'After a crash it restores the checkpoint and replays events from there.'],
        ch: ['+ Checkpoints'], m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'State', c: 'insight', t: 'Stateful streams', sc: s10,
        b: ['Counting, joining and sessions need memory of past events. That state is split by key across machines and checkpointed with the log position.'],
        m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Lambda', c: 'technique', t: 'Lambda architecture', sc: s11,
        b: ['The <b>Lambda</b> architecture runs both: a stream layer for fast, approximate results and a batch layer that later recomputes exact ones.', 'The downside is writing the same logic twice.'],
        m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'eventually' } },
      { s: 'Kappa', c: 'technique', t: 'Kappa architecture', sc: s12,
        b: ['The <b>Kappa</b> architecture uses only streams. To fix a bug or change logic, replay the whole retained log through the new version of the job.', 'One codebase, if the log keeps enough history.'],
        m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Choosing', c: 'insight', t: 'Batch or stream?', sc: s13,
        b: ['Batch suits reports, billing and model training, where a delay is fine and simplicity matters. Streams suit fraud detection, alerts and live dashboards, where seconds matter.'],
        m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } },
      { s: 'Recap', c: 'recap', t: 'Batch and stream in short', sc: s14,
        b: ['<ul class="takeaways"><li>Keep analytics off the production database.</li><li>Batch: big, cheap, late, easy to re-run.</li><li>Stream: continuous and fresh.</li><li>Window by event time; checkpoint for exact results.</li><li>Replay the log to reprocess.</li></ul>'],
        co: ['next', 'Next chapter: security, starting with authentication.'],
        m: { freshness: '1 s', prodLoad: 30, eventsDay: '2 M', exact: 'yes' } }
    ]
  });
})();
