// ==========================================
// CHAPTER 9 — WHOLE SYSTEMS
// ==========================================

// ---------- HLD & LLD ----------
(() => {
  const hld = (o = {}) => scene({
    users: crowd(0, -2, 12, 'Users'),
    lb: box(0, 5, { color: 'yellow', glyph: 'split', label: 'Load balancer', w: 1.8, h: 1.3 }),
    api: box(-4, 11, { scale: .7, color: 'blue', label: 'API', ...(o.api || {}) }),
    cache: box(5, 12, { scale: .6, color: 'red', glyph: 'zap', label: 'Cache' }),
    q: queue(-1, 15, 3, { dir: [1, 0], len: 3, label: 'queue' }),
    wk: box(5, 18, { scale: .55, color: 'orange', glyph: 'cpu', label: 'Workers' }),
    db: dbx(-5, 20, { label: 'Database', scale: .8, labelBelow: true }),
    ...(o.extra || {})
  }, { ul: ln('users', 'lb', { heads: 'both' }), la: ln('lb', 'api', { heads: 'both' }), ac: ln('api', 'cache', { heads: 'both' }), ad: ln('api', 'db', { heads: 'both' }), aq: ln('api', 'q'), qw: ln('q', 'wk', { gapA: 3 }) },
  [fl('ul la ac', { bounce: true, rate: .8 }), fl('ul la ad', { bounce: true, rate: .5, delay: .4 }), fl('aq', { kind: 'msg', rate: .5 }), fl('qw', { kind: 'msg', rate: .5, delay: .5 })]);
  const lld = (title, lines, icon) => scene({ p: panel(0, 0, title, lines, { dx: -150, dy: -90, icon: icon || 'fileText' }) });
  const s1 = scene({ p: panel(0, 0, 'Two zoom levels', ['high-level design (HLD):', '  the boxes and arrows', '  services, stores, flows', 'low-level design (LLD):', '  inside one box', '  classes, tables, APIs, algorithms'], { dx: -150, dy: -90, icon: 'zoomIn' }) });
  const s2 = lld('Start with requirements', ['functional: what it must do', '  shorten a link, redirect it', 'non-functional: how well', '  100 M redirects/day, < 50 ms', '  links never lost, 99.9% up', '# numbers drive the design'], 'listOrdered');
  const s3 = hld({});
  const s4 = hld({ extra: { p: panel(12, 4, 'HLD answers', ['which components exist?', 'how does data flow?', 'where is state stored?', 'how does it scale and fail?', '+ shared with the whole team'], { dx: 40, dy: -60, icon: 'network' }) } });
  const s5 = ext(hld({ api: { color: 'violet', heat: .3, tags: [tg('zoom in', 'violet', 'zoomIn')] } }), { e: { p: panel(12, 4, 'Inside the API', ['LinkService', '  create(url, user) → Link', '  resolve(code) → url', 'CodeGenerator', '  next() → "aZ3x9Q"'], { dx: 40, dy: -60, icon: 'boxes' }) } });
  const s6 = lld('Data model and API', ['table links', '  code     varchar(8)  primary key', '  url      text', '  owner    bigint', '  created  timestamp', 'POST /links  {url} → {code}', 'GET  /{code} → 301 to url'], 'database');
  const s7 = lld('Talking through a design', ['1. clarify requirements and scale', '2. rough numbers (napkin math)', '3. high-level boxes and data flow', '4. zoom into the hardest parts', '5. bottlenecks, failures, trade-offs', '# explain why, not only what'], 'signpost');
  const s8 = ext(s3, { e: { p: panel(12, 4, 'HLD & LLD', ['requirements and numbers first', 'HLD: components and data flow', 'LLD: classes, tables, APIs', 'go deep where it is hardest', 'always state the trade-offs'], { dx: 40, dy: -60, icon: 'zoomIn' }) } });

  defineLesson('hld-lld', {
    summary: 'The two zoom levels of a design: the big picture of components, and the detail inside each one.',
    minutes: 8, level: 'beginner',
    metrics: ['zoom', 'unit', 'output'],
    legend: ['req', 'res', ['msg', 'job']],
    goals: [['What high-level and low-level design cover', 0], ['Why requirements come first', 1], ['What a high-level diagram should answer', 3], ['What low-level design adds', 4], ['How to walk through a design', 6]],
    steps: [
      { s: 'Two levels', c: 'setup', t: 'Two zoom levels', sc: s1,
        b: ['<b>High-level design</b> shows the whole system: services, databases, caches, queues and how data flows between them.', '<b>Low-level design</b> zooms into one component: its classes, data model, API and algorithms.'],
        m: { zoom: '—', unit: '—', output: '—' } },
      { s: 'Requirements', c: 'technique', t: 'Requirements first', sc: s2,
        b: ['Before drawing anything, write down what the system must do and how well: traffic, latency, durability and availability targets.', 'These numbers decide whether you need caches, sharding or queues at all.'],
        m: { zoom: 'whole product', unit: 'requirements', output: 'goals + numbers' } },
      { s: 'HLD', c: 'solution', t: 'The high-level diagram', sc: s3,
        b: ['The high-level design for a link shortener: users reach an API through a load balancer; the API reads from a cache and a database, and hands slow work to workers through a queue.'],
        m: { zoom: 'whole system', unit: 'services, stores', output: 'boxes + arrows' } },
      { s: 'What it answers', c: 'insight', t: 'What the HLD answers', sc: s4,
        b: ['A good high-level design shows which parts exist, how data moves, where state lives, and how the system grows and survives failures.', 'It is the map the whole team shares.'],
        m: { zoom: 'whole system', unit: 'services, stores', output: 'boxes + arrows' } },
      { s: 'LLD', c: 'technique', t: 'Zooming into one box', sc: s5,
        b: ['Low-level design opens one box. Inside the API: a link service with clear methods, and a code generator that produces short unique codes.', 'This is where responsibilities, interfaces and design patterns are decided.'],
        m: { zoom: 'one service', unit: 'classes, methods', output: 'class design' } },
      { s: 'Data & API', c: 'technique', t: 'Data model and API', sc: s6,
        b: ['Low-level design also fixes the tables, keys and indexes, and the exact API: endpoints, inputs, outputs and errors.'],
        m: { zoom: 'one service', unit: 'tables, endpoints', output: 'schema + API' } },
      { s: 'Walkthrough', c: 'insight', t: 'Walking through a design', sc: s7,
        b: ['A good walkthrough goes from requirements and rough numbers, to the high-level picture, to the hardest parts in detail, and finally to bottlenecks and failure cases.', 'Explain the reasons and the trade-offs, not just the boxes.'],
        m: { zoom: 'both', unit: 'decisions', output: 'design + trade-offs' } },
      { s: 'Recap', c: 'recap', t: 'HLD and LLD in short', sc: s8,
        b: ['<ul class="takeaways"><li>Requirements and numbers come first.</li><li>HLD: components and how data flows.</li><li>LLD: classes, tables and APIs inside one part.</li><li>Go deep where the problem is hardest.</li><li>State trade-offs explicitly.</li></ul>'],
        co: ['next', 'Next: designing a URL shortener end to end.'],
        m: { zoom: 'both', unit: 'decisions', output: 'design + trade-offs' } }
    ]
  });
})();

// ---------- Design a URL Shortener ----------
(() => {
  const mk = (o = {}) => {
    const e = {
      users: crowd(0, -2, 12, o.crowd || 'Visitors'),
      ...(o.lb ? { lb: box(0, 5, { color: 'yellow', glyph: 'split', label: 'Load balancer', w: 1.8, h: 1.3 }) } : {}),
      api: box(0, o.lb ? 11 : 9, { color: 'blue', label: o.apiLabel || 'Link service', ...(o.api || {}) }),
      db: dbx(0, o.lb ? 21 : 18, { label: o.dbLabel || 'Links DB', labelBelow: true, ...(o.db || {}) }),
      ...(o.cache ? { cache: box(8, o.lb ? 14 : 12, { scale: .65, color: 'red', glyph: 'zap', label: 'Cache', ...(o.cacheO || {}) }) } : {}),
      ...(o.extra || {})
    };
    const top = o.lb ? 'lb' : 'api';
    const l = { ua: ln('users', top, { heads: 'both', label: o.label }), ...(o.lb ? { la: ln('lb', 'api', { heads: 'both' }) } : {}), ad: ln('api', 'db', { heads: 'both' }), ...(o.cache ? { ac: ln('api', 'cache', { heads: 'both' }) } : {}), ...(o.links || {}) };
    const pre = o.lb ? ['ua', 'la'] : ['ua'];
    const f = o.f || (o.cache ? [fl([...pre, 'ac'], { bounce: true, rate: 1.6 }), fl([...pre, 'ad'], { bounce: true, rate: .3, delay: .5 })] : [fl([...pre, 'ad'], { bounce: true, rate: 1 })]);
    return scene(e, l, f);
  };
  const s1 = scene({ p: panel(0, 0, 'Requirements', ['shorten: long URL → sho.rt/aZ3x9Q', 'redirect: visit code → original URL', 'optional: custom names, expiry, stats', 'scale: 100 M new links / month', '       10 B redirects / month', 'redirects fast; links never lost'], { dx: -150, dy: -90, icon: 'listOrdered' }) });
  const s2 = scene({ p: panel(0, 0, 'Napkin math', ['writes: 100 M / month ≈ 40 / s', 'reads: 10 B / month ≈ 4,000 / s', '  peaks ~ 20,000 / s', 'read-heavy: 100 reads per write', 'storage: 500 B × 1.2 B/year', '  ≈ 600 GB / year', '# fits one DB; reads need caching'], { dx: -150, dy: -90, icon: 'sigma' }) });
  const s3 = mk({ label: 'GET /aZ3x9Q → 301', extra: { p: panel(10, 4, 'API', ['POST /links  { url }', '  → { code: "aZ3x9Q" }', 'GET /{code}', '  → 301/302 Location: long URL'], { dx: 40, dy: -60, icon: 'globe' }) } });
  const s4 = mk({ crowd: 'Creators', label: 'POST /links', api: { tags: [tg('code = hash(url)[0:7]', 'red', 'hash')] }, db: { tags: [tg('two URLs, same code!', 'red', 'alert')] } });
  const s5 = mk({ crowd: 'Creators', label: 'POST /links', api: { tags: [tg('id 125,999,812 → “8Mv3Lq”', 'green', 'hash')] }, extra: { p: panel(10, 4, 'Counter + base62', ['unique number from an ID service', 'encode with 0-9 a-z A-Z', '62^7 ≈ 3.5 trillion codes', '+ never collides', '! sequential codes are guessable'], { dx: 40, dy: -60, icon: 'hash' }) } });
  const s6 = mk({ crowd: 'Creators', label: 'POST /links', extra: { ids: box(9, 6, { scale: .6, color: 'violet', glyph: 'ticket', label: 'ID ranges' }), p: panel(12, 14, 'Ranges', ['each server reserves 1,000 ids', 'hands them out from memory', '+ no shared bottleneck', '+ shuffle bits for unguessable codes'], { dx: 40, dy: -40, icon: 'ticket' }) }, links: { ai: ln('api', 'ids', { heads: 'both', style: 'dashed', label: 'next 1,000' }) } });
  const s7 = mk({ db: { cpu: .85, tags: [tg('20,000 reads/s', 'red', 'alert')] }, f: [fl('ua ad', { bounce: true, rate: 3, speed: 1.3 })] });
  const s8 = mk({ cache: true, cacheO: { tags: [tg('hit rate 95%', 'green', 'zap')] }, db: { tags: [tg('1,000 reads/s', 'green', 'check')] } });
  const s9 = mk({ cache: true, label: '301 vs 302', extra: { p: panel(12, 2, 'Redirect type', ['301 permanent: browsers remember', '  + fewer requests reach you', '  ! no click stats, cannot change', '302 temporary: every click arrives', '  + analytics, editable links'], { dx: 40, dy: -60, icon: 'signpost' }) } });
  const s10 = mk({ cache: true, extra: { q: queue(-6, 13, 3, { dir: [-1, 0], len: 3, label: 'clicks' }), an: dbx(-13, 16, { label: 'Analytics', color: 'yellow', labelBelow: true, scale: .7 }) },
    links: { aq: ln('api', 'q', { gapB: -.2 }), qa: ln('q', 'an', { gapA: 3 }) },
    f: [fl('ua ac', { bounce: true, rate: 1.6 }), fl('aq', { kind: 'msg', rate: 1.6 }), fl('qa', { kind: 'msg', rate: .4 })] });
  s10.entities.api.tags = [tg('redirect first, count later', 'green', 'zap')];
  const s11 = mk({ lb: true, cache: true, dbLabel: 'Links DB (replicated)', db: { tags: [tg('sharded by code', 'violet', 'database')] }, extra: { p: panel(12, 2, 'Scale and safety', ['stateless servers behind a balancer', 'cache replicated in each region', 'DB replicas; shard by code later', 'rate-limit link creation', 'scan new URLs for malware'], { dx: 40, dy: -60, icon: 'shield' }) } });
  const s12 = ext(s11, { e: { p: panel(12, 2, 'URL shortener', ['read-heavy: cache redirects', 'unique codes: counter + base62', 'hand out id ranges', '302 for stats, 301 for speed', 'count clicks asynchronously', 'replicate; rate-limit creation'], { dx: 40, dy: -60, icon: 'listOrdered' }) } });

  defineLesson('url-shortener', {
    summary: 'Design a service that turns long links into short codes and redirects billions of clicks quickly.',
    minutes: 13, level: 'intermediate',
    metrics: ['redirectMs', 'dbQps', 'codeKind', 'linksKept'],
    legend: ['req', 'res', ['msg', 'click event']],
    goals: [['How requirements and napkin math shape the design', 1], ['Why hashing URLs leads to collisions', 3], ['How counters and base62 make unique codes', 4], ['How caching handles read-heavy traffic', 7], ['How to record clicks without slowing redirects', 9]],
    steps: [
      { s: 'Requirements', c: 'setup', t: 'What are we building?', sc: s1,
        b: ['Users submit a long URL and get a short one; visiting the short one redirects to the original. Redirects must be fast and links must never be lost.', 'Expect 100 million new links and 10 billion redirects a month.'],
        m: { redirectMs: null, dbQps: '—', codeKind: '—', linksKept: '—' } },
      { s: 'Numbers', c: 'insight', t: 'Napkin math', sc: s2,
        b: ['About 40 writes and 4,000 reads per second, with peaks five times higher. Reads outnumber writes 100 to 1.', 'Storage is only around 600 GB a year: one database can hold it. The challenge is reading fast.'],
        m: { redirectMs: null, dbQps: '—', codeKind: '—', linksKept: '600 GB / year' } },
      { s: 'API', c: 'technique', t: 'The API', sc: s3,
        b: ['Two endpoints: one creates a link and returns its code; the other looks up a code and answers with a redirect to the long URL.'],
        m: { redirectMs: 40, dbQps: 4000, codeKind: '—', linksKept: '600 GB / year' } },
      { s: 'Hashing', c: 'problem', t: 'Hashing the URL', sc: s4,
        b: ['A first idea: take the first seven characters of a hash of the URL. Short and simple, but different URLs sometimes produce the same prefix.', 'Detecting and retrying collisions adds database checks to every write.'],
        m: { redirectMs: 40, dbQps: 4000, codeKind: 'hash, collides', linksKept: '600 GB / year' } },
      { s: 'Counter', c: 'solution', t: 'A counter in base62', sc: s5,
        b: ['Instead give every link a unique number and write it in <b>base62</b> (digits plus lower and upper case letters). Seven characters cover 3.5 trillion links.', 'Unique by construction: no collisions, no checks.'],
        ch: ['~ Hash → counter + base62'], m: { redirectMs: 40, dbQps: 4000, codeKind: 'counter, unique', linksKept: '600 GB / year' } },
      { s: 'Ranges', c: 'technique', t: 'Handing out ranges', sc: s6,
        b: ['A single counter would be a bottleneck and a single point of failure. Each server reserves a block of 1,000 numbers at a time and hands them out from memory.', 'Mixing the bits before encoding makes codes hard to guess.'],
        ch: ['+ ID range service'], m: { redirectMs: 40, dbQps: 4000, codeKind: 'counter, unique', linksKept: '600 GB / year' } },
      { s: 'Read load', c: 'problem', t: 'Redirects swamp the database', sc: s7,
        b: ['At peak, 20,000 redirect lookups a second hit the database, and a few viral links take most of them.'],
        m: { redirectMs: 120, dbQps: 20000, codeKind: 'counter, unique', linksKept: '600 GB / year' } },
      { s: 'Cache', c: 'solution', t: 'Cache popular codes', sc: s8,
        b: ['Links almost never change, so they cache perfectly. A cache of popular codes answers 95% of redirects from memory.', 'The database sees only a trickle of reads.'],
        ch: ['+ Cache'], m: { redirectMs: 8, dbQps: 1000, codeKind: 'counter, unique', linksKept: '600 GB / year' } },
      { s: '301 or 302', c: 'tradeoff', t: 'Permanent or temporary redirect?', sc: s9,
        b: ['A <b>301</b> (permanent) redirect is remembered by browsers, so repeat clicks never reach you: cheaper, but no click counts and no editing.', 'A <b>302</b> (temporary) makes every click arrive, allowing analytics and changes.'],
        m: { redirectMs: 8, dbQps: 1000, codeKind: 'counter, unique', linksKept: '600 GB / year' } },
      { s: 'Clicks', c: 'technique', t: 'Counting clicks', sc: s10,
        b: ['Recording each click in the database during the redirect would slow it down. Instead, redirect immediately and push a click event onto a queue.', 'Analytics workers aggregate clicks in the background.'],
        ch: ['+ Click queue', '+ Analytics store'], m: { redirectMs: 8, dbQps: 1000, codeKind: 'counter, unique', linksKept: '600 GB / year' } },
      { s: 'Scale', c: 'solution', t: 'Scaling and safety', sc: s11,
        b: ['Stateless servers behind a load balancer, database replicas for durability, and sharding by code if the data outgrows one machine.', 'Rate-limit link creation and check new URLs against malware lists, since shorteners attract abuse.'],
        ch: ['+ Load balancer', '+ Replicas'], m: { redirectMs: 8, dbQps: 1000, codeKind: 'counter, unique', linksKept: 'replicated' } },
      { s: 'Recap', c: 'recap', t: 'URL shortener in short', sc: s12,
        b: ['<ul class="takeaways"><li>Numbers show it is read-heavy and small.</li><li>Counter + base62 gives unique short codes.</li><li>Hand out id ranges to avoid a bottleneck.</li><li>Cache redirects; choose 301 or 302 deliberately.</li><li>Count clicks asynchronously.</li></ul>'],
        co: ['next', 'Next: designing a news feed.'],
        m: { redirectMs: 8, dbQps: 1000, codeKind: 'counter, unique', linksKept: 'replicated' } }
    ]
  });
})();

// ---------- Design a News Feed ----------
(() => {
  const base = (o = {}) => {
    const e = {
      author: laptop(-9, 0, o.author || 'Alice posts', o.authorO || {}),
      reader: phone(9, 0, 'Bob opens feed'),
      post: box(-5, 9, { scale: .75, color: 'green', glyph: 'send', label: 'Post service' }),
      feed: box(5, 10, { scale: .75, color: 'blue', glyph: 'list', label: 'Feed service', ...(o.feed || {}) }),
      pdb: dbx(-9, 21, { label: 'Posts', labelBelow: true, scale: .8 }),
      gdb: dbx(5, 22, { label: 'Follows', labelBelow: true, scale: .8, color: 'teal' }),
      ...(o.extra || {})
    };
    const l = { ap: ln('author', 'post'), rf: ln('reader', 'feed', { heads: 'both', label: o.readLabel }), pp: ln('post', 'pdb', { heads: 'both' }), fg: ln('feed', 'gdb', { heads: 'both' }), fp: ln('feed', 'pdb', { heads: 'both', label: o.fpLabel }), ...(o.links || {}) };
    return scene(e, l, o.f || [fl('ap pp', { kind: 'write', rate: .4 }), fl('rf', { bounce: true, rate: .5, hold: o.slow ? 1.5 : 0 }), fl('fg', { bounce: true, rate: .5, delay: .3 }), fl('fp', { bounce: true, rate: o.slow ? 2 : .5, delay: .6, kind: o.slow ? 'slow' : 'req' })]);
  };
  const cacheE = (o = {}) => ({ fc: box(14, 15, { color: 'red', glyph: 'zap', label: 'Feed caches', w: 1.9, h: 1.4, ...(o.fc || {}) }), ...(o.w ? { fw: box(-1, 15, { scale: .55, color: 'orange', glyph: 'cpu', label: 'Fan-out' }) } : {}) });
  const push = (o = {}) => {
    const s = base({ ...o, extra: { ...cacheE({ w: true, fc: o.fc }), ...(o.extra || {}) }, links: { pw: ln('post', 'fw', { label: 'new post' }), wc: ln('fw', 'fc', { label: o.wcLabel || 'add to 200 feeds' }), fcc: ln('feed', 'fc', { heads: 'both' }), ...(o.links || {}) } });
    delete s.links.fp;
    s.flows = o.f || [fl('ap pp', { kind: 'write', rate: .4 }), fl('pw', { kind: 'msg', rate: .4, delay: .4 }), fl('wc', { kind: 'write', rate: o.wcRate || 1.2, delay: .7 }), fl('rf fcc', { bounce: true, rate: .6 })];
    return s;
  };
  const s1 = scene({ p: panel(0, 0, 'Requirements', ['post text and photos', 'see posts from people you follow,', '  newest or ranked first', 'scale: 300 M daily users', '  each opens the feed ~10× a day', 'feed loads in < 200 ms', 'a new post can take a few seconds'], { dx: -150, dy: -90, icon: 'listOrdered' }) });
  const s2 = base({ readLabel: 'my feed?', fpLabel: 'posts by 200 people' });
  const s3 = base({ slow: true, readLabel: 'my feed?', fpLabel: '200 lookups, merge, sort', feed: { cpu: .9, tags: [tg('35,000 feeds / s', 'red', 'alert')] } });
  const s4 = push({});
  const s5 = push({ author: 'Star posts', authorO: { tags: [tg('50 M followers', 'amber', 'users')] }, wcLabel: 'add to 50,000,000 feeds', wcRate: 6, extra: {}, fc: { heat: .5 } });
  const s6 = push({ author: 'Star posts', authorO: { tags: [tg('celebrity: no fan-out', 'green', 'users')] }, links: { fp2: ln('feed', 'pdb', { heads: 'both', label: '+ a few celebrities’ posts' }) },
    f: [fl('rf fcc', { bounce: true, rate: .6 }), fl('fp2', { bounce: true, rate: .6, delay: .3 }), fl('ap pp', { kind: 'write', rate: .4 })] });
  const s7 = push({ extra: { p: panel(18, 4, 'What the cache holds', ['per user: newest 500 post ids', '  (ids only, ~4 KB each)', 'post bodies cached separately', '+ one post stored once', '+ feeds rebuilt if a cache is lost'], { dx: 40, dy: -60, icon: 'layers' }) } });
  const s8 = push({ extra: { rk: box(10, 4, { scale: .55, color: 'violet', glyph: 'sparkles', label: 'Ranker' }) }, links: { fr: ln('feed', 'rk', { heads: 'both', label: 'score 500 candidates' }) },
    f: [fl('rf fcc', { bounce: true, rate: .6 }), fl('fr', { bounce: true, rate: .6, delay: .4 })] });
  const s9 = push({ fc: { tags: [tg('only active users’ feeds', 'green', 'users')] }, extra: { p: panel(18, 4, 'Save work', ['skip fan-out to inactive users', 'build their feed on first visit', '+ most accounts are dormant'], { dx: 40, dy: -60, icon: 'gauge' }) } });
  const s10 = push({ extra: { cdn: box(16, 0, { scale: .6, color: 'teal', glyph: 'image', label: 'CDN' }) }, links: { rc: ln('reader', 'cdn', { heads: 'both', label: 'photos' }) }, f: [fl('rf fcc', { bounce: true, rate: .6 }), fl('rc', { bounce: true, rate: .8, kind: 'heavy' })] });
  const s11 = push({ extra: { p: panel(18, 4, 'Paging', ['first page: 20 posts', 'next: “after post id 8812”', '+ stable as new posts arrive', 'new posts: “3 new” banner'], { dx: 40, dy: -60, icon: 'listOrdered' }) } });
  const s12 = ext(s6, { e: { p: panel(18, 4, 'News feed', ['pull on read is slow at scale', 'push to feed caches on write', 'pull for celebrities: hybrid', 'cache ids; bodies separately', 'rank, page with cursors, CDN media'], { dx: 40, dy: -60, icon: 'list' }) } });

  defineLesson('news-feed', {
    summary: 'Design a feed that shows each user recent posts from everyone they follow, fast, for hundreds of millions of people.',
    minutes: 14, level: 'advanced',
    metrics: ['feedMs', 'readWork', 'fanout', 'postDelay'],
    legend: ['req', 'res', 'write', ['msg', 'new post'], ['slow', 'slow read']],
    goals: [['Why building feeds on read gets slow', 2], ['How fan-out on write precomputes feeds', 3], ['Why celebrities break pure fan-out', 4], ['How a hybrid approach fixes it', 5], ['How ranking, paging and media fit in', 7]],
    steps: [
      { s: 'Requirements', c: 'setup', t: 'What are we building?', sc: s1,
        b: ['Users post updates and see a feed of posts from people they follow. 300 million daily users open the feed about ten times a day.', 'The feed must load in under 200 ms; a new post may take a few seconds to appear.'],
        m: { feedMs: null, readWork: '—', fanout: '—', postDelay: '—' } },
      { s: 'Pull', c: 'technique', t: 'Build the feed on read', sc: s2,
        b: ['The simplest design: when Bob opens his feed, look up who he follows, fetch their recent posts, merge and sort.', 'Posting is just one write.'],
        m: { feedMs: 300, readWork: 200, fanout: 1, postDelay: 'instant' } },
      { s: 'Too slow', c: 'problem', t: 'Reads get expensive', sc: s3,
        b: ['Bob follows 200 people, so every feed open needs 200 lookups plus a merge. At 35,000 feed opens a second, that is millions of lookups per second.', 'Feeds take over a second.'],
        m: { feedMs: 1400, readWork: 200, fanout: 1, postDelay: 'instant' } },
      { s: 'Push', c: 'solution', t: 'Fan-out on write', sc: s4,
        b: ['Flip it: when Alice posts, workers add the post id to the cached feed of each of her followers. Reading a feed becomes one cache lookup.', 'Reads are what users wait for, and there are far more of them, so do the work at write time.'],
        ch: ['+ Fan-out workers', '+ Per-user feed caches'], m: { feedMs: 60, readWork: 1, fanout: 200, postDelay: '~2 s' } },
      { s: 'Celebrities', c: 'problem', t: 'The celebrity problem', sc: s5,
        b: ['A star with 50 million followers posts. Fan-out means 50 million cache writes for one post, taking many minutes and swamping the workers.'],
        m: { feedMs: 60, readWork: 1, fanout: '50,000,000', postDelay: '20 min' } },
      { s: 'Hybrid', c: 'solution', t: 'A hybrid approach', sc: s6,
        b: ['Fan out for ordinary users, but not for the few accounts with huge followings. When Bob opens his feed, take his cached feed and merge in recent posts from the celebrities he follows.', 'Each side handles the case it is good at.'],
        ch: ['~ Celebrities: pull on read'], m: { feedMs: 80, readWork: 'cache + few', fanout: 200, postDelay: '~2 s' } },
      { s: 'Cache', c: 'technique', t: 'What to cache', sc: s7,
        b: ['Each feed cache holds only post ids, the newest few hundred. Post contents are stored and cached once, separately.', 'If a feed cache is lost, it can be rebuilt by pulling.'],
        m: { feedMs: 80, readWork: 'cache + few', fanout: 200, postDelay: '~2 s' } },
      { s: 'Ranking', c: 'technique', t: 'Ranking', sc: s8,
        b: ['Many feeds are ranked, not just newest first. A ranking step scores a few hundred candidate posts by predicted interest and orders the page.', 'Ranking a small candidate set keeps it fast.'],
        m: { feedMs: 120, readWork: 'cache + few', fanout: 200, postDelay: '~2 s' } },
      { s: 'Inactive', c: 'technique', t: 'Skip inactive users', sc: s9,
        b: ['Many accounts rarely log in. Skip fan-out to them, and build their feed by pulling the next time they visit.', 'This saves a large share of writes.'],
        m: { feedMs: 80, readWork: 'cache + few', fanout: 60, postDelay: '~2 s' } },
      { s: 'Media', c: 'technique', t: 'Photos and videos', sc: s10,
        b: ['Feeds are mostly images and video. Store them in object storage and serve them through a CDN close to users, so feed servers only send text and links.'],
        m: { feedMs: 80, readWork: 'cache + few', fanout: 60, postDelay: '~2 s' } },
      { s: 'Paging', c: 'technique', t: 'Scrolling', sc: s11,
        b: ['Return 20 posts at a time with a cursor for the next page, so new posts arriving at the top do not shift what the user sees.', 'New posts appear as a “new posts” banner rather than jumping the page.'],
        m: { feedMs: 80, readWork: 'cache + few', fanout: 60, postDelay: '~2 s' } },
      { s: 'Recap', c: 'recap', t: 'News feed in short', sc: s12,
        b: ['<ul class="takeaways"><li>Pulling on read gets too slow at scale.</li><li>Fan out to feed caches on write.</li><li>Pull celebrity posts at read time: a hybrid.</li><li>Cache ids; store posts once.</li><li>Rank candidates, page with cursors, serve media from a CDN.</li></ul>'],
        co: ['next', 'Next: designing a chat system.'],
        m: { feedMs: 80, readWork: 'cache + few', fanout: 60, postDelay: '~2 s' } }
    ]
  });
})();

// ---------- Design a Chat System ----------
(() => {
  const mk = (o = {}) => {
    const e = {
      alice: phone(-8, 0, 'Alice'), bob: phone(8, 2, 'Bob', o.bob || {}),
      g1: box(-6, 9, { scale: .65, color: 'blue', label: 'Gateway 3', ...(o.g1 || {}) }), g2: box(6, 10, { scale: .65, color: 'blue', label: 'Gateway 8', ...(o.g2 || {}) }),
      ...(o.core !== false ? { chat: box(0, 16, { color: 'violet', glyph: 'message', label: 'Chat service', w: 1.9, h: 1.4, ...(o.chat || {}) }) } : {}),
      ...(o.db ? { db: dbx(-6, 23, { label: 'Messages', labelBelow: true, scale: .8, ...(o.dbO || {}) }) } : {}),
      ...(o.extra || {})
    };
    const l = { a: ln('alice', 'g1', { heads: 'both', label: o.aLabel }), b: ln('bob', 'g2', { heads: 'both', style: o.bobOff ? 'off' : 'solid' }),
      ...(o.core !== false ? { c1: ln('g1', 'chat', { heads: 'both' }), c2: ln('chat', 'g2', { heads: 'both' }) } : {}),
      ...(o.db ? { cd: ln('chat', 'db', { heads: 'both', label: o.cdLabel }) } : {}), ...(o.links || {}) };
    return scene(e, l, o.f || [fl('a c1', { kind: 'msg', rate: .5 }), ...(o.db ? [fl('cd', { kind: 'write', rate: .5, delay: .6 })] : []), fl('c2 b', { kind: 'msg', rate: .5, delay: .9, reverse: false })]);
  };
  const s1 = scene({ p: panel(0, 0, 'Requirements', ['one-to-one and group chats', 'delivered instantly when online', 'stored and delivered when back', 'in order; never lost', 'sent / delivered / read ticks', 'scale: 50 M people online', '  1 M messages / second'], { dx: -150, dy: -90, icon: 'listOrdered' }) });
  const s2 = mk({ aLabel: 'WebSocket', g1: { tags: [tg('50,000 connections each', 'blue', 'network')] }, core: false, f: [fl('a', { kind: 'ping', back: 'ping', bounce: true, rate: .4 }), fl('b', { kind: 'ping', back: 'ping', bounce: true, rate: .4 })] });
  const s3 = mk({ chat: { tags: [tg('Bob is on gateway 8', 'violet', 'signpost')] }, extra: { pr: box(10, 18, { scale: .55, color: 'red', glyph: 'database', label: 'Session map' }) }, links: { cp: ln('chat', 'pr', { heads: 'both', style: 'dashed' }) } });
  const s4 = mk({ db: true, cdLabel: 'save first', chat: { tags: [tg('ack after saving', 'green', 'check')] } });
  const s5 = mk({ db: true, bobOff: true, bob: { tags: [tg('offline', 'gray', 'smartphone')] }, extra: { pn: box(14, 6, { scale: .55, color: 'orange', glyph: 'bell', label: 'Push notify' }) }, links: { cn: ln('chat', 'pn', { style: 'dashed' }), nb: ln('pn', 'bob', { style: 'dashed' }) },
    f: [fl('a c1', { kind: 'msg', rate: .5 }), fl('cd', { kind: 'write', rate: .5, delay: .6 }), fl('cn nb', { kind: 'push', rate: .5, delay: 1 })] });
  const s6 = mk({ db: true, bob: { tags: [tg('back: “after msg 9017”', 'green', 'refresh')] }, f: [fl('b c2', { kind: 'req', rate: .4 }), fl('cd', { bounce: true, rate: .4, delay: .5, back: 'msg' })] });
  const s7 = mk({ db: true, dbO: { tags: [tg('seq per chat: 9018, 9019…', 'violet', 'listOrdered')] }, extra: { p: panel(14, 18, 'Ordering', ['clocks on phones disagree', 'chat service numbers each message', '  per conversation', 'clients sort by that number', '+ partition by chat id'], { dx: 40, dy: -40, icon: 'listOrdered' }) } });
  const s8 = mk({ db: true, aLabel: 'retry with client id c-77', chat: { tags: [tg('seen c-77 → skip', 'green', 'key')] }, f: [fl('a', { kind: 'retry', rate: .6, bounce: true }), fl('c1', { kind: 'msg', rate: .5, delay: .3 })] });
  const grp = Object.fromEntries([0, 1, 2, 3, 4].map(i => ['m' + i, phone(14 + (i % 3) * 3, 12 + Math.floor(i / 3) * 4 + i, 'Member', { scale: .6 })]));
  const s9 = mk({ db: true, chat: { tags: [tg('group of 200: fan out', 'violet', 'users')] }, extra: grp, links: Object.fromEntries([0, 1, 2, 3, 4].map(i => ['gm' + i, ln('chat', 'm' + i, { style: 'dashed' })])),
    f: [fl('a c1', { kind: 'msg', rate: .5 }), ...[0, 1, 2, 3, 4].map(i => fl('gm' + i, { kind: 'msg', rate: .5, delay: .8 + i * .1 }))] });
  const s10 = mk({ db: true, bob: { tags: [tg('✓✓ read', 'blue', 'eye')] }, extra: { p: panel(14, 18, 'Receipts & presence', ['sent: server saved it', 'delivered: reached the device', 'read: shown on screen', 'receipts are small messages too', 'presence from heartbeats'], { dx: 40, dy: -40, icon: 'check' }) },
    f: [fl('a c1', { kind: 'msg', rate: .4 }), fl('c2 b', { kind: 'msg', rate: .4, delay: .7 }), fl('b c2', { kind: 'ping', rate: .4, delay: 1.3 })] });
  const s11 = mk({ db: true, dbO: { label: 'Messages (wide-column)', tags: [tg('partition: chat id · sort: seq', 'violet', 'database')] }, extra: { p: panel(14, 18, 'Storage', ['huge write volume, mostly recent reads', 'wide-column store (Cassandra-like)', 'partition key: chat id', 'sort key: sequence number', '+ old media in object storage'], { dx: 40, dy: -40, icon: 'database' }) } });
  const s12 = ext(s4, { e: { p: panel(14, 18, 'Chat system', ['WebSockets via gateways', 'route by a session map', 'save before acknowledging', 'push notify offline users', 'sequence numbers per chat', 'client ids remove duplicates'], { dx: 40, dy: -40, icon: 'message' }) } });

  defineLesson('chat', {
    summary: 'Design a messaging system that delivers instantly, keeps order, and never loses a message, even when people go offline.',
    minutes: 14, level: 'advanced',
    metrics: ['deliverMs', 'canLoseMsg', 'ordered', 'conns'],
    legend: ['req', 'res', ['msg', 'message'], 'write', ['push', 'notification'], ['ping', 'heartbeat / receipt'], 'retry'],
    goals: [['How persistent connections deliver messages instantly', 1], ['How to route messages to the right gateway', 2], ['Why messages are saved before acknowledging', 3], ['How offline delivery and ordering work', 4], ['How groups, receipts and storage fit in', 8]],
    steps: [
      { s: 'Requirements', c: 'setup', t: 'What are we building?', sc: s1,
        b: ['One-to-one and group chats, delivered instantly when online and stored for when people come back. Messages must stay in order and never be lost.', 'Expect 50 million people online and a million messages a second.'],
        m: { deliverMs: null, canLoseMsg: '—', ordered: '—', conns: '—' } },
      { s: 'Connections', c: 'technique', t: 'Persistent connections', sc: s2,
        b: ['Every app keeps a WebSocket open to a <b>gateway</b> server. Gateways only hold connections; 50 million users need around a thousand of them.', 'Heartbeats keep connections alive and show who is online.'],
        ch: ['+ Gateways with WebSockets'], m: { deliverMs: null, canLoseMsg: '—', ordered: '—', conns: '50 M on ~1,000 gateways' } },
      { s: 'Routing', c: 'technique', t: 'Finding Bob', sc: s3,
        b: ['Alice is on gateway 3, Bob on gateway 8. A session map records which gateway holds each user’s connection.', 'The chat service looks Bob up and forwards the message to gateway 8, which pushes it down his connection.'],
        ch: ['+ Chat service', '+ Session map'], m: { deliverMs: 80, canLoseMsg: 'yes', ordered: 'no', conns: '50 M on ~1,000 gateways' } },
      { s: 'Save first', c: 'solution', t: 'Save before acknowledging', sc: s4,
        b: ['If a server crashes mid-delivery, the message is gone. So the chat service writes every message to durable storage first, then acknowledges to Alice (one tick), then delivers.', 'Once Alice sees the tick, the message cannot be lost.'],
        ch: ['+ Message store'], m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'no', conns: '50 M on ~1,000 gateways' } },
      { s: 'Offline', c: 'technique', t: 'Bob is offline', sc: s5,
        b: ['Bob has no open connection. The message is already stored; a push notification tells his phone something is waiting.'],
        ch: ['+ Push notifications'], m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'no', conns: '50 M on ~1,000 gateways' } },
      { s: 'Sync', c: 'technique', t: 'Catching up', sc: s6,
        b: ['When Bob reconnects, his app says which message it saw last in each chat and fetches everything after it.', 'Live pushes are the fast path; this sync is the safety net.'],
        m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'no', conns: '50 M on ~1,000 gateways' } },
      { s: 'Ordering', c: 'problem', t: 'Keeping order', sc: s7,
        b: ['Phone clocks disagree, and messages can arrive at the server out of order. Using timestamps from devices would shuffle conversations.', 'The chat service assigns each message an increasing <b>sequence number</b> per conversation; clients sort by it.'],
        ch: ['+ Sequence number per chat'], m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'yes', conns: '50 M on ~1,000 gateways' } },
      { s: 'Duplicates', c: 'technique', t: 'No duplicates', sc: s8,
        b: ['Alice’s connection drops before her tick arrives, so the app sends the message again. The app gives every message its own id; the server ignores ids it has already stored.'],
        m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'yes', conns: '50 M on ~1,000 gateways' } },
      { s: 'Groups', c: 'technique', t: 'Group chats', sc: s9,
        b: ['A message to a group is stored once and fanned out to each member’s gateway or notification.', 'Very large groups and channels limit fan-out by having members pull new messages instead.'],
        m: { deliverMs: 120, canLoseMsg: 'no', ordered: 'yes', conns: '50 M on ~1,000 gateways' } },
      { s: 'Receipts', c: 'technique', t: 'Ticks and presence', sc: s10,
        b: ['Delivered and read receipts are just small messages sent back the same way. Presence comes from gateway heartbeats and is shared lazily with contacts.'],
        m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'yes', conns: '50 M on ~1,000 gateways' } },
      { s: 'Storage', c: 'technique', t: 'Storing billions of messages', sc: s11,
        b: ['The store takes a huge stream of writes and mostly serves recent messages per chat. A wide-column store partitioned by chat id and sorted by sequence number fits well.', 'Photos and videos go to object storage and a CDN.'],
        m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'yes', conns: '50 M on ~1,000 gateways' } },
      { s: 'Recap', c: 'recap', t: 'Chat system in short', sc: s12,
        b: ['<ul class="takeaways"><li>Gateways hold WebSocket connections.</li><li>A session map routes messages to the right gateway.</li><li>Save before acknowledging; sync on reconnect.</li><li>Sequence numbers keep order; client ids stop duplicates.</li><li>Fan out to groups; store by chat id.</li></ul>'],
        co: ['next', 'You have finished the course. Try the Design Lab to build your own systems.'],
        m: { deliverMs: 90, canLoseMsg: 'no', ordered: 'yes', conns: '50 M on ~1,000 gateways' } }
    ]
  });
})();
