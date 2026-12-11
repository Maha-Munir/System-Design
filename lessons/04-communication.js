// ==========================================
// CHAPTER 4 — COMMUNICATION
// ==========================================

// ---------- REST, RPC & GraphQL ----------
(() => {
  const P = (title, lines, o = {}) => panel(8, 8, title, lines, { dx: 40, dy: -60, icon: 'fileText', ...o });
  const three = (o = {}) => scene({
    ph: phone(0, 0, 'Profile screen'),
    gw: o.gw ? box(0, 8, { color: 'violet', glyph: 'workflow', label: o.gw, w: 1.9, h: 1.5 }) : null,
    u: box(-5, o.gw ? 16 : 11, { scale: .65, color: 'blue', glyph: 'user', label: '/users/7' }),
    p: box(0, o.gw ? 17 : 12, { scale: .65, color: 'green', glyph: 'image', label: '/users/7/posts' }),
    f: box(5, o.gw ? 18 : 13, { scale: .65, color: 'orange', glyph: 'users', label: '/users/7/friends' }),
    ...(o.extra || {})
  }, o.gw ? { pg: ln('ph', 'gw', { heads: 'both', label: o.label }), g1: ln('gw', 'u', { heads: 'both' }), g2: ln('gw', 'p', { heads: 'both' }), g3: ln('gw', 'f', { heads: 'both' }) }
    : { r1: ln('ph', 'u', { heads: 'both' }), r2: ln('ph', 'p', { heads: 'both' }), r3: ln('ph', 'f', { heads: 'both', label: o.label }) }, o.f);
  const s1 = scene({ ph: phone(0, 0, 'App'), api: box(0, 10, { color: 'blue', label: 'API' }), p: P('The contract', ['which operations exist', 'what each one takes and returns', 'what errors look like', '# both sides build against it'], { icon: 'fileText' }) },
    { a: ln('ph', 'api', { heads: 'both', label: '?' }) }, [fl('a', { bounce: true, rate: .6 })]);
  const rest = (o = {}) => three({ label: o.label, f: ['r1', 'r2', 'r3'].map((l, i) => fl(l, { bounce: true, kind: 'heavy', rate: .45, delay: i * .35, speed: o.speed || 1 })), extra: o.extra });
  const s2 = rest({ extra: { p: P('REST', ['GET /users/7', 'GET /users/7/posts', 'GET /users/7/friends', '# resources + HTTP verbs', '! each returns every field'], { icon: 'globe' }) } });
  const s3 = rest({ label: '140 ms each on 4G', speed: .45, extra: { n: note(-6, 4, 'mobile network', { tone: 'amber', icon: 'smartphone', z: 2 }) } });
  const s4 = three({ gw: 'GraphQL', label: 'one query, exact fields', f: [fl('pg', { bounce: true, rate: .6, hold: .6 }), fl('g1', { bounce: true, rate: .5 }), fl('g2', { bounce: true, rate: .5 }), fl('g3', { bounce: true, rate: .5 })],
    extra: { p: P('query', ['user(id: 7) {', '  name', '  posts(first: 3) { title }', '  friends(first: 5) { name } }'], { icon: 'git' }) } });
  const s5 = three({ gw: 'GraphQL', label: 'deeply nested query', f: [fl('pg', { bounce: true, rate: .5, hold: 2, kind: 'heavy' }), fl('g1', { bounce: true, rate: 2, kind: 'slow' }), fl('g2', { bounce: true, rate: 2, kind: 'slow' }), fl('g3', { bounce: true, rate: 2, kind: 'slow' })],
    extra: { p: P('The catch', ['friends → their friends → posts…', '! one request, enormous work', '! HTTP caching no longer helps', '+ limit depth and cost per query'], { icon: 'alert' }) } });
  const svc = scene({ a: box(0, 0, { color: 'blue', label: 'Orders' }), b: box(0, 10, { color: 'pink', glyph: 'creditCard', label: 'Payments' }), p: P('RPC (gRPC)', ['charge(order_id, amount) → Receipt', '+ binary, compact, typed', '+ generated client code', '# great between your own services'], { icon: 'zap' }) },
    { ab: ln('a', 'b', { heads: 'both', label: 'charge()' }) }, [fl('ab', { bounce: true, rate: 2, speed: 1.4 })]);
  const s7 = scene({ ph: phone(0, 0, 'Feed'), api: box(0, 10, { color: 'blue', label: 'API' }), p: P('Pagination', ['GET /posts?limit=20', '→ 20 posts + next=“cursor_9017”', 'GET /posts?after=cursor_9017', '+ stable even as new posts arrive'], { icon: 'listOrdered' }) },
    { a: ln('ph', 'api', { heads: 'both', label: 'page 1, then page 2' }) }, [fl('a', { bounce: true, rate: .8 })]);
  const s8 = scene({ old: phone(-4, 0, 'App v1 (old)'), nu: phone(4, 0, 'App v2'), api: box(0, 10, { color: 'blue', label: 'API', tags: [tg('renamed “name” → “full_name”', 'red', 'alert')] }) },
    { o: ln('old', 'api', { heads: 'both' }), n: ln('nu', 'api', { heads: 'both' }) }, [fl('o', { kind: 'fail', rate: .6 }), fl('n', { bounce: true, rate: .6 })]);
  s8.entities.p = P('Versions', ['old apps live on for years', '+ only add fields, never rename', '+ /v2 for breaking changes', '+ remove after usage drops to 0'], { icon: 'git' });
  const s9 = scene({ p: panel(0, 0, 'Choosing', ['public API, cacheable  → REST', 'many screens, mobile  → GraphQL', 'service to service     → gRPC', '# you can use all three'], { dx: -140, dy: -60, icon: 'signpost' }) });
  const s10 = ext(s4, { e: { p: P('APIs', ['REST: simple, cacheable, chatty', 'GraphQL: exact data, needs limits', 'RPC: fast and typed internally', 'paginate with cursors', 'evolve without breaking old clients'], { icon: 'listOrdered' }) } });

  defineLesson('rest-rpc-graphql', {
    summary: 'Three common ways for programs to ask each other for things, and how each one fits different clients and screens.',
    minutes: 11, level: 'beginner',
    metrics: ['trips', 'payload', 'screenMs', 'unused'],
    legend: ['req', 'res', ['heavy', 'large response'], 'fail'],
    goals: [['What an API contract is', 0], ['How REST models resources', 1], ['How GraphQL fetches exactly what a screen needs', 3], ['Where RPC shines', 5], ['How to change an API without breaking clients', 7]],
    steps: [
      { s: 'Contract', c: 'setup', t: 'An agreement between programs', sc: s1,
        b: ['An <b>API</b> is the contract between a client and a server: which operations exist, what they accept and what they return.', 'Teams build against the contract independently, so it must be clear and stable.'],
        m: { trips: '—', payload: '—', screenMs: null, unused: '—' } },
      { s: 'REST', c: 'technique', t: 'REST: resources and verbs', sc: s2,
        b: ['<b>REST</b> treats data as resources with URLs, used through HTTP verbs: <code>GET /users/7</code>, <code>POST /orders</code>.', 'It is simple, widely understood, and works with HTTP caching. A profile screen needs three calls.'],
        co: ['tip', 'Each REST endpoint returns the whole resource, even fields the screen does not show.'],
        ch: ['+ 3 REST calls per screen'], m: { trips: 3, payload: '48 KB', screenMs: 210, unused: 94 } },
      { s: 'On 4G', c: 'problem', t: 'On a phone network', sc: s3,
        b: ['On a mobile connection every round trip is slow. Three calls, some waiting on earlier answers, and 48 KB of mostly unused data make the screen take nearly half a second.', 'The chattiness of REST hurts most where networks are worst.'],
        m: { trips: 3, payload: '48 KB', screenMs: 420, unused: 94 } },
      { s: 'GraphQL', c: 'solution', t: 'GraphQL: ask for exactly this', sc: s4,
        b: ['With <b>GraphQL</b> the client sends one query describing the fields it wants, across related data. The server gathers it and returns exactly that.', 'One round trip, 3 KB, nothing wasted.'],
        co: ['tip', 'Each screen asks for its own shape of data without a new endpoint on the server.'],
        ch: ['+ GraphQL layer', '~ 3 calls → 1 query'], m: { trips: 1, payload: '3 KB', screenMs: 140, unused: 0 } },
      { s: 'The catch', c: 'tradeoff', t: 'Flexible queries can be expensive', sc: s5,
        b: ['Clients can also ask for a lot: friends of friends of friends, with all their posts. One innocent-looking request triggers thousands of database lookups.', 'And because every query differs, plain HTTP caching no longer works.'],
        co: ['warn', 'Limit query depth and cost, and batch lookups on the server to avoid one query per item.'],
        m: { trips: 1, payload: '2.1 MB', screenMs: 3800, unused: 0 } },
      { s: 'RPC', c: 'technique', t: 'RPC between services', sc: svc,
        b: ['<b>RPC</b> makes a remote call look like a function call: <code>charge(order, amount)</code>. Frameworks like gRPC use a compact binary format and generate typed client code.', 'Ideal for internal traffic between your own services.'],
        co: ['tip', 'Browsers cannot speak gRPC directly, so it is usually kept behind a public REST or GraphQL layer.'],
        m: { trips: 1, payload: '3 KB', screenMs: 130, unused: 0 } },
      { s: 'Pagination', c: 'technique', t: 'Paging through long lists', sc: s7,
        b: ['Never return a whole list at once. Return a page and a cursor that marks where it ended; the next request asks for items after that cursor.', 'Unlike page numbers, cursors do not skip or repeat items when new ones arrive.'],
        ch: ['+ Cursor pagination'], m: { trips: 1, payload: '3 KB', screenMs: 130, unused: 0 } },
      { s: 'Versions', c: 'problem', t: 'Changing an API', sc: s8,
        b: ['Renaming a field breaks every old app still installed on phones, and some will never update.', 'Treat APIs as promises: add new fields, keep old ones, and introduce a new version only for unavoidable breaking changes.'],
        m: { trips: 1, payload: '3 KB', screenMs: 130, unused: 0 } },
      { s: 'Choosing', c: 'insight', t: 'Which one?', sc: s9,
        b: ['REST for public, cacheable APIs; GraphQL when many clients need different shapes of data; RPC between internal services.', 'Many systems use all three, each where it fits.'],
        m: { trips: 1, payload: '3 KB', screenMs: 130, unused: 0 } },
      { s: 'Recap', c: 'recap', t: 'APIs in short', sc: s10,
        b: ['<ul class="takeaways"><li>An API is a contract; keep it stable.</li><li>REST is simple and cacheable but chatty.</li><li>GraphQL fetches exactly what a screen needs; guard its cost.</li><li>RPC is fast and typed for internal calls.</li><li>Paginate with cursors and evolve without breaking clients.</li></ul>'],
        co: ['next', 'Next: message queues, for work that should not make the user wait.'],
        m: { trips: 1, payload: '3 KB', screenMs: 140, unused: 0 } }
    ]
  });
})();

// ---------- Message Queues ----------
(() => {
  const WPOS = [[12, 7], [12, 11], [12.5, 3], [12.5, 15], [16, 9]];
  const workers = (n, mk) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['w' + i, box(WPOS[i][0], WPOS[i][1], { scale: .5, color: 'orange', glyph: 'cpu', label: 'Worker', ...(mk ? mk(i) : {}) })]));
  const mk = (o = {}) => {
    const n = o.n ?? 2;
    const ents = {
      u: laptop(0, 0, 'Users'),
      api: box(0, 8, { color: 'blue', label: 'API', ...(o.api || {}) }),
      q: queue(4, 9, o.q ?? 2, { dir: [1, 0], len: 5, kind: 'msg', kinds: o.kinds, label: o.qLabel || 'queue' }),
      ...workers(n, o.each),
      ...(o.extra || {})
    };
    const links = { ua: ln('u', 'api', { heads: 'both' }), aq: ln('api', 'q', { gapB: -.3 }) };
    for (let i = 0; i < n; i++) links['qw' + i] = ln('q', 'w' + i, { gapA: 4.5, style: 'dashed' });
    Object.assign(links, o.links || {});
    const flows = o.f || [fl('ua', { bounce: true, rate: 1.4, hold: .1 }), fl('aq', { kind: 'msg', rate: 1.4 }), ...Array.from({ length: n }, (_, i) => fl('qw' + i, { kind: 'msg', rate: .6, delay: i * .3 }))];
    return scene(ents, links, flows);
  };
  const s1 = scene({ u: laptop(0, 0, 'Users'), api: box(0, 9, { color: 'blue', label: 'API', cpu: .95, heat: .5, tags: [tg('resizing video in the request', 'red', 'hourglass')] }) },
    { ua: ln('u', 'api', { heads: 'both' }) }, [fl('ua', { bounce: true, rate: 1, kind: 'slow', hold: 2.5, speed: .6 }), fl('ua', { kind: 'fail', rate: .4 })]);
  const s2 = mk();
  const s3 = mk({ q: 9, qLabel: '1,200 waiting', f: [fl('ua', { bounce: true, rate: 3 }), fl('aq', { kind: 'msg', rate: 3 }), fl('qw0', { kind: 'msg', rate: .6 }), fl('qw1', { kind: 'msg', rate: .6 })] });
  const s4 = mk({ n: 5, q: 5, qLabel: '300 waiting' });
  const s5 = mk({ n: 4, q: 3, each: i => i === 1 ? { dead: true } : {}, extra: { lost: note(15, 13, 'its jobs vanished', { tone: 'red', icon: 'alert', z: 2 }) } });
  const s6 = mk({ n: 4, q: 4, each: i => i === 1 ? { dead: true } : { tags: i === 0 ? [tg('ack after done', 'green', 'check')] : [] }, extra: { lost: note(15, 13, 'unacked job → back in queue', { tone: 'green', icon: 'refresh', z: 2 }) },
    f: [fl('aq', { kind: 'msg', rate: 1.2 }), fl('qw0', { kind: 'msg', bounce: true, back: 'res', rate: .5 }), fl('qw2', { kind: 'msg', bounce: true, back: 'res', rate: .5 }), fl('qw3', { kind: 'msg', bounce: true, back: 'res', rate: .5 }), fl('qw1', { kind: 'retry', reverse: true, rate: .3 })] });
  const s7 = mk({ n: 4, q: 4, kinds: ['msg', 'msg', 'poison', 'msg'], extra: { dlq: queue(5, 15, 1, { dir: [1, 0], len: 3, kind: 'poison', label: 'dead letters' }) },
    links: { qd: ln('q', 'dlq', { gapA: 1.5, style: 'dashed', tone: 'red', label: 'after 3 failures' }) },
    f: [fl('aq', { kind: 'msg', rate: 1.2 }), fl('qw0', { kind: 'msg', rate: .5 }), fl('qw2', { kind: 'msg', rate: .5 }), fl('qd', { kind: 'poison', rate: .3 })] });
  const s8 = mk({ n: 3, q: 4, kinds: ['msg', 'mine', 'msg', 'mine'], extra: { o: note(9, 17, 'Alice: “paid” handled before “created”', { tone: 'red', icon: 'listOrdered', z: 2 }) } });
  const parts = Object.fromEntries([0, 1, 2, 3].map(i => ['p' + i, queue(4 + i * 1.8, 9 + i * .3, 2, { dir: [0, 1], len: 3.2, kind: i === 1 ? 'mine' : 'msg' })]));
  const s9 = scene({ u: laptop(0, 0, 'Users'), api: box(-4, 7, { color: 'blue', label: 'API' }), ...parts, ...workers(4, i => ({ label: 'Worker ' + (i + 1) })), n: note(4, 16, 'partition = hash(user) % 4', { tone: 'violet', icon: 'hash', z: 1 }) },
    { ua: ln('u', 'api', { heads: 'both' }), ap: ln('api', 'p1', { gapB: -.2 }), pw: ln('p1', 'w1', { style: 'dashed', gapA: 3.2 }) },
    [fl('ua', { bounce: true, rate: 1.2 }), fl('ap', { kind: 'mine', rate: 1 }), fl('pw', { kind: 'mine', rate: 1 })]);
  const s10 = mk({ n: 5, q: 9, qLabel: 'full: 50,000', api: { tags: [tg('503 · retry in 60 s', 'amber', 'ban')] }, f: [fl('ua', { bounce: true, rate: 2, back: 'res' }), fl('aq', { kind: 'msg', rate: .6 }), ...[0, 1, 2, 3, 4].map(i => fl('qw' + i, { kind: 'msg', rate: .5, delay: i * .2 }))] });
  const s11 = ext(s6, { e: { p: panel(14, 2, 'Queues', ['accept fast, work later', 'workers scale with the backlog', 'ack after the work is done', 'dead-letter poison messages', 'partition for order', 'cap the queue: backpressure'], { dx: 40, dy: -70, icon: 'inbox' }) } });

  defineLesson('queues', {
    summary: 'Hand slow work to a queue so users get an instant answer, and workers process it reliably in the background.',
    minutes: 12, level: 'beginner',
    metrics: ['respond', 'backlog', 'workers', 'lost'],
    legend: ['req', 'res', ['msg', 'job'], ['slow', 'retry'], ['poison', 'poison message'], 'fail'],
    goals: [['Why slow work should leave the request path', 0], ['How a queue decouples producers and workers', 1], ['How queues absorb spikes', 2], ['How acknowledgements prevent lost jobs', 5], ['How partitions keep related jobs in order', 8]],
    steps: [
      { s: 'Slow upload', c: 'problem', t: 'Users wait for slow work', sc: s1,
        b: ['When a user uploads a video, the API transcodes it before answering. That takes 30 seconds, during which the request ties up a server.', 'Under load, requests time out and a quarter of uploads fail.'],
        m: { respond: 30000, backlog: '—', workers: 0, lost: '25%' } },
      { s: 'Add a queue', c: 'solution', t: 'Put the work on a queue', sc: s2,
        b: ['The API now just stores the upload, puts a job on a <b>queue</b> and answers “processing” within milliseconds.', 'Separate <b>workers</b> take jobs off the queue and do the slow part in the background.'],
        co: ['insight', 'The producer and the workers no longer need to be fast, or even running, at the same time.'],
        ch: ['+ Queue', '+ 2 workers'], m: { respond: 80, backlog: 2, workers: 2, lost: 0 } },
      { s: 'Spike', c: 'insight', t: 'The queue absorbs a spike', sc: s3,
        b: ['A burst of uploads arrives. The API keeps answering instantly; the jobs simply wait in the queue.', 'The backlog grows to 1,200, but nothing fails. Workers catch up when the burst passes.'],
        co: ['tip', 'A queue turns a spike that would crash servers into a delay that users barely notice.'],
        ch: ['~ Backlog 2 → 1,200'], m: { respond: 85, backlog: 1200, workers: 2, lost: 0 } },
      { s: 'More workers', c: 'solution', t: 'Scale workers on the backlog', sc: s4,
        b: ['Autoscale workers on queue length: when the backlog grows, add workers; when it empties, remove them.', 'Five workers bring the backlog down quickly.'],
        ch: ['~ 2 → 5 workers'], m: { respond: 80, backlog: 300, workers: 5, lost: 0 } },
      { s: 'Crash', c: 'problem', t: 'A worker crashes mid-job', sc: s5,
        b: ['A worker takes a job and crashes halfway through. If the queue deleted the job when it was handed out, that video is never processed.', 'Twelve jobs disappear without a trace.'],
        ch: ['− Worker 2 crashed'], m: { respond: 80, backlog: 300, workers: 4, lost: 12 } },
      { s: 'Acks', c: 'solution', t: 'Acknowledge when done', sc: s6,
        b: ['Workers now <b>acknowledge</b> a job only after finishing it. If no ack arrives within a timeout, the queue hands the job to another worker.', 'No job is lost, but a job may occasionally run twice.'],
        co: ['warn', 'At-least-once delivery means duplicates. Make jobs safe to repeat (idempotent).'],
        ch: ['+ Acknowledgements', '+ Redelivery on timeout'], m: { respond: 80, backlog: 320, workers: 4, lost: 0 } },
      { s: 'Poison', c: 'technique', t: 'Poison messages', sc: s7,
        b: ['One corrupt file crashes every worker that tries it. It is redelivered again and again, blocking others and wasting capacity.', 'After three failed attempts, move it to a <b>dead-letter queue</b> for a human to inspect.'],
        ch: ['+ Dead-letter queue after 3 tries'], m: { respond: 80, backlog: 60, workers: 4, lost: 0 } },
      { s: 'Order', c: 'problem', t: 'Jobs out of order', sc: s8,
        b: ['With many workers, jobs finish in whatever order they happen to. Alice’s “order paid” event is processed before “order created”, and the system gets confused.', 'Parallelism and ordering pull against each other.'],
        m: { respond: 80, backlog: 60, workers: 3, lost: 0 } },
      { s: 'Partitions', c: 'technique', t: 'Partition by key', sc: s9,
        b: ['Split the queue into <b>partitions</b> and route every job by a key, such as the user id. Each partition is read by one worker in order.', 'All of Alice’s events stay in order; different users still run in parallel.'],
        co: ['tip', 'Kafka and similar logs work exactly this way.'],
        ch: ['+ 4 partitions keyed by user'], m: { respond: 80, backlog: 60, workers: 4, lost: 0 } },
      { s: 'Backpressure', c: 'technique', t: 'When the queue is full', sc: s10,
        b: ['If producers outrun workers for hours, the queue grows without limit and jobs become uselessly old. Cap its size.', 'When it is full, the API answers <code>503</code> with “retry in 60 s”, pushing back on clients instead of failing silently later.'],
        co: ['insight', 'Backpressure turns an invisible, growing problem into a visible, bounded one.'],
        ch: ['+ Queue limit: 50,000', '+ 503 when full'], m: { respond: 120, backlog: 50000, workers: 5, lost: 0 } },
      { s: 'Recap', c: 'recap', t: 'Queues in short', sc: s11,
        b: ['<ul class="takeaways"><li>Accept work fast; do it in the background.</li><li>Queues absorb spikes; scale workers on the backlog.</li><li>Ack after finishing; make jobs safe to repeat.</li><li>Dead-letter poison messages.</li><li>Partition by key for order; cap queues for backpressure.</li></ul>'],
        co: ['next', 'Next: publish/subscribe, when many services care about the same event.'],
        m: { respond: 80, backlog: 60, workers: 4, lost: 0 } }
    ]
  });
})();

// ---------- Pub/Sub & Events ----------
(() => {
  const svcs = (o = {}) => ({
    em: box(-5, 15, { scale: .6, color: 'pink', glyph: 'mail', label: 'Email', ...(o.em || {}) }),
    inv: box(-0.5, 16.5, { scale: .6, color: 'yellow', glyph: 'boxes', label: 'Inventory' }),
    an: box(4, 18, { scale: .6, color: 'violet', glyph: 'trendingUp', label: 'Analytics' }),
    sh: box(8.5, 19.5, { scale: .6, color: 'teal', glyph: 'send', label: 'Shipping' }),
    ...(o.fraud ? { fr: box(13, 21, { scale: .6, color: 'red', glyph: 'shield', label: 'Fraud check', tags: [tg('new', 'green', 'plus')] }) } : {})
  });
  const ids = (o = {}) => ['em', 'inv', 'an', 'sh', ...(o.fraud ? ['fr'] : [])];
  const direct = (o = {}) => scene({ u: laptop(0, 0, 'Shopper'), ord: box(0, 7, { color: 'blue', label: 'Orders', ...(o.ord || {}) }), ...svcs(o) },
    { uo: ln('u', 'ord', { heads: 'both' }), ...Object.fromEntries(ids().map(id => ['o_' + id, ln('ord', id, { heads: 'both', tone: o.em && id === 'em' ? 'red' : undefined })])) }, o.f);
  const bus = (o = {}) => scene({
    u: laptop(0, 0, 'Shopper'), ord: box(-4, 6, { color: 'blue', label: 'Orders', scale: .85, ...(o.ord || {}) }),
    bus: box(2, 9, { color: 'yellow', glyph: 'radio', label: 'Event bus', w: 2.6, d: 1.3, h: 1, tags: [tg('topic: order.placed', 'amber', 'hash')] }),
    ...svcs(o), ...(o.extra || {})
  }, { uo: ln('u', 'ord', { heads: 'both' }), ob: ln('ord', 'bus', { label: o.pubLabel }), ...Object.fromEntries(ids(o).map(id => ['b_' + id, ln('bus', id, { style: o.down === id ? 'off' : 'solid' })])), ...(o.links || {}) },
    o.f || [fl('uo', { bounce: true, rate: .6 }), fl('ob', { kind: 'msg', rate: .6, delay: .4 }), ...ids(o).filter(id => id !== o.down).map((id, i) => fl('b_' + id, { kind: 'msg', rate: .6, delay: .9 }))]);
  const s1 = direct({ ord: { tags: [tg('waits for all 4', 'amber', 'hourglass')] }, f: [fl('uo', { bounce: true, rate: .5, hold: 2 }), ...ids().map((id, i) => fl('o_' + id, { bounce: true, rate: .5, delay: i * .4 }))] });
  const s2 = direct({ em: { dead: true }, ord: { tags: [tg('checkout fails', 'red', 'alert')] }, f: [fl('uo', { kind: 'fail', rate: .5 }), fl('o_em', { kind: 'fail', rate: .5 }), fl('o_inv', { bounce: true, rate: .5 })] });
  const s3 = bus({ pubLabel: 'publish once' });
  const s4 = scene({ p: panel(0, 0, 'Queue vs topic', ['queue: each job to ONE worker', '  (share the work)', 'topic: each event to EVERY subscriber', '  (each gets its own copy)', '# a subscriber group can share', '# its copy like a queue'], { dx: -160, dy: -70, icon: 'radio' }) });
  const s5 = bus({ fraud: true, extra: { n: note(-8, 2, 'Orders did not change', { tone: 'green', icon: 'check', z: 2 }) } });
  const s6 = bus({ em: { dead: true }, down: 'em', extra: { n: note(-10, 12, 'Email down: events wait for it', { tone: 'amber', icon: 'inbox', z: 2 }) } });
  const s7 = bus({ fraud: true, extra: { p: panel(14, 10, 'Trade-offs', ['! who reacts to an event?', '  hard to see from the code', '! effects are eventually applied', '+ use tracing and an event catalogue'], { dx: 30, dy: -50, icon: 'scale' }) } });
  const s8 = bus({ ord: { tags: [tg('DB write + outbox row', 'green', 'database')] }, extra: { db: dbx(-10, 2, { label: 'Orders DB', scale: .75, labelBelow: true }), rel: box(-3, 11, { scale: .5, color: 'gray', glyph: 'send', label: 'Relay' }) },
    links: { od: ln('ord', 'db', { heads: 'both', label: 'one transaction' }), dr: ln('db', 'rel'), rb: ln('rel', 'bus') },
    f: [fl('uo', { bounce: true, rate: .6 }), fl('od', { kind: 'write', rate: .6 }), fl('dr', { kind: 'msg', rate: .6, delay: .6 }), fl('rb', { kind: 'msg', rate: .6, delay: .9 }), ...ids().map(id => fl('b_' + id, { kind: 'msg', rate: .6, delay: 1.3 }))] });
  const s9 = bus({ fraud: true, extra: { log: note(2, 9, 'kept 30 days · replay from any point', { tone: 'violet', icon: 'refresh', z: 2.2, dy: 40 }) }, f: [fl('b_fr', { kind: 'msg', rate: 3, speed: 1.4 }), fl('b_an', { kind: 'msg', rate: .6 })] });
  const s10 = ext(s5, { e: { p: panel(14, 8, 'Pub/sub', ['publish facts, not commands', 'subscribers are independent', 'new consumers need no changes', 'use an outbox to publish reliably', 'retain events to replay'], { dx: 40, dy: -50, icon: 'radio' }), n: null } });

  defineLesson('pubsub', {
    summary: 'Announce that something happened and let any number of services react, without the announcer knowing who is listening.',
    minutes: 10, level: 'beginner',
    metrics: ['checkout', 'knows', 'breaks', 'subs'],
    legend: ['req', 'res', ['msg', 'event'], 'fail'],
    goals: [['Why calling every service directly is fragile', 1], ['How publishing one event decouples services', 2], ['How topics differ from queues', 3], ['How the outbox pattern avoids lost events', 7], ['How retained events can be replayed', 8]],
    steps: [
      { s: 'Call everyone', c: 'problem', t: 'Orders calls everyone', sc: s1,
        b: ['When an order is placed, the Orders service calls Email, Inventory, Analytics and Shipping one after another, and waits for each.', 'Checkout takes almost a second, and Orders must know about all four services.'],
        m: { checkout: 920, knows: '4 services', breaks: '—', subs: '—' } },
      { s: 'Email down', c: 'problem', t: 'One service down, checkout down', sc: s2,
        b: ['The Email service is down for maintenance. Its call fails, and so the whole checkout fails, even though email is not essential to buying.', 'Every direct dependency is another way to break.'],
        ch: ['− Email service down'], m: { checkout: 920, knows: '4 services', breaks: 'yes', subs: '—' } },
      { s: 'Publish', c: 'solution', t: 'Publish an event', sc: s3,
        b: ['Orders now publishes one event, <i>order placed</i>, to an <b>event bus</b> and returns. Each interested service <b>subscribes</b> and gets its own copy.', 'Checkout is fast, and Orders knows only about the bus.'],
        co: ['tip', 'Name events as facts in the past tense, like “order placed”, not as commands to others.'],
        ch: ['+ Event bus', '+ 4 subscribers'], m: { checkout: 140, knows: '1 event bus', breaks: 'no', subs: 4 } },
      { s: 'Queue vs topic', c: 'insight', t: 'Queues and topics', sc: s4,
        b: ['A queue gives each message to <b>one</b> worker, to share out work. A topic gives each event to <b>every</b> subscriber, so each can react in its own way.', 'Often both are combined: every subscriber group gets a copy, shared among its workers.'],
        m: { checkout: 140, knows: '1 event bus', breaks: 'no', subs: 4 } },
      { s: 'New subscriber', c: 'solution', t: 'Adding a subscriber', sc: s5,
        b: ['The fraud team wants to check every order. They subscribe to <i>order placed</i>. Orders is not changed or even redeployed.', 'Producers and consumers can now evolve independently.'],
        ch: ['+ Fraud check subscribes'], m: { checkout: 140, knows: '1 event bus', breaks: 'no', subs: 5 } },
      { s: 'Catch up', c: 'insight', t: 'Subscribers catch up later', sc: s6,
        b: ['If Email is down, its events wait on the bus. When it returns, it works through them and sends the emails, a little late.', 'Other subscribers are unaffected.'],
        m: { checkout: 140, knows: '1 event bus', breaks: 'no', subs: 5 } },
      { s: 'Trade-offs', c: 'tradeoff', t: 'What you give up', sc: s7,
        b: ['With events, nobody calls anybody, so the flow of a business process is hard to see in code. Effects happen eventually, not instantly.', 'Debugging means following events across services.'],
        co: ['tip', 'Keep a catalogue of events and their subscribers, and trace each event with an id.'],
        m: { checkout: 140, knows: '1 event bus', breaks: 'no', subs: 5 } },
      { s: 'Outbox', c: 'problem', t: 'Saved but never announced', sc: s8,
        b: ['Orders saves the order, then publishes the event. If it crashes in between, the order exists but nobody hears about it.', 'The <b>outbox</b> pattern writes the event into an outbox table in the same transaction as the order. A relay then publishes outbox rows.'],
        co: ['tip', 'Either both the order and its event are saved, or neither is.'],
        ch: ['+ Outbox table', '+ Relay to the bus'], m: { checkout: 145, knows: '1 event bus', breaks: 'no', subs: 5 } },
      { s: 'Replay', c: 'insight', t: 'Replaying old events', sc: s9,
        b: ['Event logs such as Kafka keep events for days or weeks. A new subscriber can start from the beginning and build its data from history.', 'A buggy subscriber can be fixed and replayed.'],
        co: ['tip', 'Replays deliver events again, so subscribers must handle duplicates.'],
        ch: ['+ Events kept 30 days'], m: { checkout: 140, knows: '1 event bus', breaks: 'no', subs: 5 } },
      { s: 'Recap', c: 'recap', t: 'Pub/sub in short', sc: s10,
        b: ['<ul class="takeaways"><li>Publish facts; let subscribers decide what to do.</li><li>Publishers do not know or wait for subscribers.</li><li>New subscribers need no changes elsewhere.</li><li>Use an outbox to never lose events.</li><li>Retained events allow catch-up and replay.</li></ul>'],
        co: ['next', 'Next: pushing updates to users in real time.'],
        m: { checkout: 140, knows: '1 event bus', breaks: 'no', subs: 5 } }
    ]
  });
})();

// ---------- Real-time Updates ----------
(() => {
  const mk = (o = {}) => scene({
    bob: phone(0, 0, 'Bob', { tags: o.bobTags || [] }),
    srv: box(0, 10, { color: 'blue', label: 'Server', ...(o.srv || {}) }),
    alice: laptop(9, 15, 'Alice'),
    ...(o.extra || {})
  }, { bs: ln('bob', 'srv', { heads: 'both', label: o.label, style: o.style || 'solid' }), as: ln('alice', 'srv', { label: 'sends “hi”' }), ...(o.links || {}) }, o.f);
  const s1 = mk({ srv: { tags: [tg('cannot reach Bob', 'red', 'alert')] }, label: 'only Bob can start a request', style: 'dashed', f: [fl('as', { kind: 'msg', rate: .5 })] });
  const s2 = mk({ label: 'any news? (every 2 s)', f: [fl('as', { kind: 'msg', rate: .3 }), fl('bs', { bounce: true, back: 'empty', rate: .8 })] });
  const s3 = scene({ crowd: crowd(0, 0, 16, '1 M open apps'), srv: box(0, 11, { color: 'blue', label: 'Servers', cpu: .9, heat: .5, tags: [tg('500,000 req/s, mostly empty', 'red', 'alert')] }) },
    { cs: ln('crowd', 'srv', { heads: 'both' }) }, [fl('cs', { bounce: true, back: 'empty', rate: 6, speed: 1.3 })]);
  const s4 = mk({ label: 'held open until news', f: [fl('as', { kind: 'msg', rate: .4 }), fl('bs', { bounce: true, rate: .4, hold: 2, back: 'msg' })] });
  const s5 = mk({ label: 'stream: server → Bob', f: [fl('as', { kind: 'msg', rate: .5 }), fl('bs', { reverse: true, kind: 'msg', rate: .5, delay: .4 })] });
  const s6 = mk({ label: 'WebSocket: both ways', f: [fl('as', { kind: 'msg', rate: .5 }), fl('bs', { reverse: true, kind: 'msg', rate: .5, delay: .4 }), fl('bs', { kind: 'msg', rate: .3, delay: 1 }), fl('bs', { kind: 'ping', back: 'ping', bounce: true, rate: .2 })] });
  const s7 = scene({
    bob: phone(-4, 0, 'Bob'), alice: laptop(6, -1, 'Alice'),
    g1: box(-4, 9, { scale: .7, color: 'blue', label: 'Gateway 1' }), g2: box(6, 10, { scale: .7, color: 'blue', label: 'Gateway 7' }),
    ps: box(1, 17, { color: 'red', glyph: 'radio', label: 'Pub/sub', w: 1.8, h: 1.3, tags: [tg('channel: chat 42', 'violet', 'hash')] })
  }, { b: ln('bob', 'g1', { heads: 'both' }), a: ln('alice', 'g2', { heads: 'both' }), p1: ln('g1', 'ps', { heads: 'both' }), p2: ln('g2', 'ps', { heads: 'both' }) },
  [fl('a', { kind: 'msg', rate: .5 }), fl('p2', { kind: 'msg', rate: .5, delay: .5 }), fl('p1', { kind: 'msg', rate: .5, delay: 1, reverse: true }), fl('b', { kind: 'msg', rate: .5, delay: 1.5, reverse: true })]);
  const s8 = mk({ bobTags: [tg('offline (tunnel)', 'gray', 'smartphone')], style: 'off', label: 'reconnect: since msg 1041', srv: { tags: [tg('stored messages', 'violet', 'database')] }, f: [fl('as', { kind: 'msg', rate: .5 }), fl('bs', { kind: 'req', back: 'msg', bounce: true, rate: .3, delay: 1.5 })] });
  const s9 = mk({ label: 'heartbeat every 30 s', srv: { tags: [tg('Bob: online', 'green', 'user')] }, f: [fl('bs', { kind: 'ping', back: 'ping', bounce: true, rate: .4 })] });
  const s10 = ext(s6, { e: { p: panel(10, 4, 'Real-time', ['polling: simple, wasteful', 'long polling: fewer empty replies', 'SSE: server → client stream', 'WebSocket: both ways', 'pub/sub between gateways', 'resume from last seen id'], { dx: 40, dy: -60, icon: 'zap' }) } });

  defineLesson('realtime', {
    summary: 'Get new messages and updates to users the moment they happen, instead of waiting for them to ask.',
    minutes: 10, level: 'beginner',
    metrics: ['delay', 'rpm', 'wasted', 'conns'],
    legend: [['empty', 'empty response'], 'req', 'res', ['msg', 'message'], ['ping', 'heartbeat']],
    goals: [['Why servers cannot simply call browsers', 0], ['How long polling cuts wasted requests', 3], ['When to use SSE versus WebSockets', 5], ['How to deliver across many servers', 6], ['How to recover after going offline', 7]],
    steps: [
      { s: 'No way in', c: 'problem', t: 'The server cannot reach Bob', sc: s1,
        b: ['Alice sends Bob a message. In plain HTTP only the client starts requests; the server has no way to knock on Bob’s phone.', 'Bob sees nothing until he refreshes.'],
        m: { delay: 'never', rpm: 0, wasted: '—', conns: 0 } },
      { s: 'Polling', c: 'technique', t: 'Ask every few seconds', sc: s2,
        b: ['The simplest fix: Bob’s app asks “anything new?” every 2 seconds. Messages arrive within 2 seconds.', 'Almost every answer is “no”.'],
        ch: ['+ Poll every 2 s'], m: { delay: 'up to 2 s', rpm: 30, wasted: 95, conns: 0 } },
      { s: 'At scale', c: 'problem', t: 'Polling at a million users', sc: s3,
        b: ['With a million open apps, polling every 2 seconds is 500,000 requests a second, nearly all of them empty.', 'Polling faster to cut the delay makes this worse.'],
        m: { delay: 'up to 2 s', rpm: 30, wasted: 95, conns: 0 } },
      { s: 'Long polling', c: 'technique', t: 'Long polling', sc: s4,
        b: ['With <b>long polling</b>, the server holds Bob’s request open until there is news or a timeout of about 30 seconds. When the reply arrives, the app immediately asks again.', 'Delivery is nearly instant and empty replies almost vanish.'],
        ch: ['~ Requests held open'], m: { delay: '< 100 ms', rpm: 2, wasted: 10, conns: '1 held / user' } },
      { s: 'SSE', c: 'technique', t: 'Server-sent events', sc: s5,
        b: ['<b>Server-sent events</b> keep one HTTP response open and let the server stream events down it whenever they happen.', 'Simple, works through most proxies, and the browser reconnects automatically. But it is one-way: server to client.'],
        co: ['tip', 'SSE is ideal for feeds, notifications and live scores.'],
        ch: ['+ Event stream'], m: { delay: '< 50 ms', rpm: 0, wasted: 0, conns: '1 per user' } },
      { s: 'WebSockets', c: 'technique', t: 'WebSockets', sc: s6,
        b: ['A <b>WebSocket</b> upgrades an HTTP connection into a two-way channel. Both sides can send messages at any time with very little overhead.', 'Chat, games and collaborative editing use them.'],
        co: ['tip', 'Send small heartbeats so dead connections are noticed and proxies do not close idle ones.'],
        ch: ['~ Two-way WebSocket'], m: { delay: '< 20 ms', rpm: 0, wasted: 0, conns: '1 per user' } },
      { s: 'Many servers', c: 'insight', t: 'Many connection servers', sc: s7,
        b: ['A million open connections are spread across many gateway servers. Alice is connected to gateway 7, Bob to gateway 1.', 'Gateways share messages through a pub/sub system: Alice’s gateway publishes to the chat’s channel; Bob’s gateway is subscribed and pushes it down.'],
        ch: ['+ Gateways', '+ Pub/sub between gateways'], m: { delay: '< 30 ms', rpm: 0, wasted: 0, conns: '1M on 20 servers' } },
      { s: 'Offline', c: 'problem', t: 'Coming back online', sc: s8,
        b: ['Bob’s phone loses signal in a tunnel. Messages sent meanwhile cannot be pushed.', 'Store messages first. When Bob reconnects, his app says “I last saw message 1041” and gets everything after it.'],
        co: ['tip', 'Treat the live connection as a fast path, never as the only path.'],
        m: { delay: '< 30 ms', rpm: 0, wasted: 0, conns: '1M on 20 servers' } },
      { s: 'Presence', c: 'technique', t: 'Who is online?', sc: s9,
        b: ['Online status comes from heartbeats: if a connection has sent nothing for a minute, mark the user away.', 'Broadcasting every change to every contact is costly, so update presence lazily, for example when a chat is opened.'],
        co: ['insight', 'Presence is approximate by nature. Users accept a few seconds of staleness.'],
        m: { delay: '< 30 ms', rpm: 2, wasted: 0, conns: '1M on 20 servers' } },
      { s: 'Recap', c: 'recap', t: 'Real-time in short', sc: s10,
        b: ['<ul class="takeaways"><li>Polling is simple but wasteful.</li><li>Long polling and SSE push without constant asking.</li><li>WebSockets give fast two-way channels.</li><li>Pub/sub connects users on different gateways.</li><li>Store messages; resume from the last seen one.</li></ul>'],
        co: ['next', 'Next chapter: reliability, keeping all of this running when parts fail.'],
        m: { delay: '< 20 ms', rpm: 0, wasted: 0, conns: '1 per user' } }
    ]
  });
})();
