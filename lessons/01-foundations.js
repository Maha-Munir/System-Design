// ==========================================
// CHAPTER 1 — FOUNDATIONS
// ==========================================

// ---------- Lifecycle of a Request ----------
(() => {
  const base = scene({
    you: laptop(0, 0, 'You'),
    url: note(0, 0, 'example.com', { z: 3.4, dy: -18, icon: 'globe' })
  });
  const dns = ext(base, {
    e: { url: null, dns: box(-7, 5, { color: 'yellow', glyph: 'globe', label: 'DNS', w: 1.9, h: 1.9, tags: [tg('20 ms', 'amber', 'clock')] }) },
    l: { yd: ln('you', 'dns', { heads: 'both', label: 'where is example.com?', labelAt: .5 }) },
    f: [fl('yd', { bounce: true, rate: .8, kind: 'req', back: 'res' })]
  });
  const connect = ext(dns, {
    e: { dns: { tags: [tg('cached', 'green', 'check')] }, web: box(0, 11, { color: 'blue', label: 'Web server', tags: [tg('93.184.216.34', 'gray')] }) },
    l: { yd: { style: 'off', label: null }, yw: ln('you', 'web', { heads: 'both', label: 'handshake · 2 round trips' }) },
    f: [fl('yw', { bounce: true, kind: 'ping', back: 'ping', rate: 1.2 })]
  });
  const request = ext(connect, {
    l: { yw: { label: 'GET /' } },
    f: [fl('yw', { bounce: true, rate: .9 })]
  });
  const fetch = ext(request, {
    e: { db: dbx(6, 17, { label: 'Database', tags: [tg('15 ms', 'green', 'clock')] }) },
    l: { wd: ln('web', 'db', { heads: 'both', label: 'SELECT …' }) },
    f: [fl('yw wd', { bounce: true, rate: .8 })]
  });
  const response = ext(fetch, {
    e: { you: { tags: [tg('page arrives', 'green', 'check')] } },
    l: { yw: { label: 'HTML · 20 ms' } },
    f: [fl('yw wd', { bounce: true, rate: .7 }), fl('yw', { kind: 'res', reverse: true, rate: .6, delay: 1 })]
  });
  const files = ext(response, {
    e: { you: { tags: [tg('+40 files', 'violet', 'layers')] }, cdn: docs(-6, 13, { n: 4, color: 'orange', glyph: 'image', label: 'CSS · JS · images' }) },
    l: { yw: { label: 'one connection · many requests' } },
    f: [fl('yw', { bounce: true, rate: 4, speed: 1.2 }), fl('wd', { bounce: true, rate: .5 })]
  });
  const slow = ext(response, {
    e: { you: { tags: [] }, db: { heat: .8, tags: [tg('400 ms', 'red', 'hourglass')] } },
    l: { wd: { label: 'slow query' } },
    f: [fl('yw', { bounce: true, rate: .5 }), fl('wd', { bounce: true, kind: 'slow', rate: .6, hold: 1.4, speed: .5 })]
  });
  const far = scene({
    au: zone(-4, -5, 4, 5, 'Sydney', 'violet'),
    us: zone(-4, 17, 6, 29, 'Virginia', 'blue'),
    you: laptop(0, 0, 'You'),
    web: box(0, 22, { color: 'blue', label: 'Web server' }),
    db: dbx(5, 26.5, { label: 'Database', scale: .8 })
  }, {
    yw: ln('you', 'web', { heads: 'both', label: '200 ms each round trip', labelTone: 'amber', labelIcon: 'globe' }),
    wd: ln('web', 'db', { heads: 'both' })
  }, [fl('yw', { bounce: true, kind: 'slow', back: 'res', speed: .45, rate: .5 }), fl('wd', { bounce: true, rate: .6 })]);
  const recap = ext(fetch, {
    e: { db: { tags: [] }, dns: { tags: [] }, sum: panel(8, 4, 'Where the time went', ['DNS lookup        20 ms', 'Connect           60 ms', 'Request + query   55 ms', 'Download          20 ms', '= Total          155 ms'], { icon: 'timer', dx: 10, dy: -40 }) },
    f: [fl('yw wd', { bounce: true, rate: .8 })]
  });

  defineLesson('request', {
    summary: 'Follow one page load from the moment you press Enter until the page is on screen, and see where every millisecond goes.',
    minutes: 10, level: 'beginner',
    metrics: ['dns', 'connect', 'request', 'download', 'total'],
    legend: ['req', 'res', ['ping', 'handshake']],
    goals: [['How DNS turns a name into an address, and why it is cached', 1], ['Why opening a connection costs round trips', 2], ['The path from browser to server to database and back', 4], ['Where the time actually goes in a page load', 6], ['What changes with a slow query or a distant user', 8]],
    steps: [
      { s: 'Hit Enter', c: 'problem', t: 'You type a URL and press Enter', sc: base,
        b: ['A browser only knows a name like <code>example.com</code>. Computers on the internet find each other by numeric address, so the name is useless until something translates it.', 'Over the next steps we follow that single page load end to end and add up the time each stage costs.'],
        co: ['insight', 'Nearly every system design question is a longer version of this one: what happens between a click and a response, and how long does each part take?'],
        m: { dns: null, connect: null, request: null, download: null, total: null } },
      { s: 'Find address', c: 'technique', t: 'DNS turns the name into an address', sc: dns,
        b: ['The browser asks a DNS resolver “what is the address of example.com?”. The resolver answers with an IP address such as <code>93.184.216.34</code>.', 'This lookup is one quick round trip, around 20 ms here, and the answer is remembered for a while.'],
        co: ['tip', 'DNS answers are cached by the browser, the operating system and the resolver. Only the first visit pays the full lookup.'],
        ch: ['+ DNS resolver', '+ Lookup: 20 ms'], m: { dns: 20, total: 20 } },
      { s: 'Connect', c: 'technique', t: 'Open a connection to the server', sc: connect,
        b: ['With an address in hand the browser opens a connection. TCP needs a short greeting, and HTTPS adds a TLS exchange on top so both sides agree on encryption keys.', 'Together that is roughly two round trips before a single byte of the page can be asked for: 60 ms.'],
        co: ['insight', 'Round trips, not bandwidth, dominate small requests. Reusing an open connection skips this whole cost.'],
        ch: ['+ Web server', '~ DNS answer cached', '+ Handshake: 2 round trips = 60 ms'], m: { dns: 20, connect: 60, total: 80 } },
      { s: 'Request', c: 'technique', t: 'Send the HTTP request', sc: request,
        b: ['Now the browser sends <code>GET /</code> with a few headers. The server reads it, works out which page is wanted and starts preparing an answer.', 'Travel plus the server’s own work takes about 40 ms.'],
        ch: ['+ GET / request'], m: { dns: 20, connect: 60, request: 40, total: 120 } },
      { s: 'Fetch data', c: 'technique', t: 'The server asks the database', sc: fetch,
        b: ['Most pages are built from stored data: the user’s name, the latest posts, prices. The server sends a query to its database and waits for rows to come back.', 'The query takes 15 ms, so the request stage grows to 55 ms.'],
        co: ['tip', 'The server and database usually sit in the same data centre, so their round trip is well under a millisecond. The query itself is what costs time.'],
        ch: ['+ Database', '+ Query: 15 ms'], m: { dns: 20, connect: 60, request: 55, total: 135 } },
      { s: 'Response', c: 'solution', t: 'The page travels back', sc: response,
        b: ['The server turns the rows into HTML and sends it back over the same connection. Downloading this first document takes about 20 ms.', 'The browser can start drawing as soon as the first bytes arrive: 155 ms after you pressed Enter.'],
        ch: ['+ HTML response: 20 ms'], m: { dns: 20, connect: 60, request: 55, download: 20, total: 155 } },
      { s: 'More files', c: 'technique', t: 'The page asks for more files', sc: files,
        b: ['The HTML mentions stylesheets, scripts, fonts and images. A typical page pulls in about 40 more files.', 'Over HTTP/2 they share the one connection and travel side by side, so they cost extra download time but no new handshakes.'],
        co: ['tip', 'Fewer, smaller and cached files are the cheapest way to make a page feel faster.'],
        ch: ['+ 40 more requests', '~ HTTP/2 multiplexes them on one connection'], m: { dns: 20, connect: 60, request: 55, download: 140, total: 275 } },
      { s: 'Slow query', c: 'problem', t: 'What if the query is slow?', sc: slow,
        b: ['Suppose the database has to scan a big table and the query takes 400 ms instead of 15 ms. Nothing else changed, yet the user now waits more than half a second.', 'Everything after the query waits for it, so one slow step delays the whole chain.'],
        co: ['insight', 'Total time is the sum of the steps in a chain. Find the biggest step first; shaving a fast one barely helps.'],
        ch: ['~ Query: 15 ms → 400 ms'], m: { dns: 20, connect: 60, request: 440, download: 20, total: 540 } },
      { s: 'Far away', c: 'problem', t: 'What if the user is far away?', sc: far,
        b: ['Now the user is in Sydney and the server in Virginia. Light in fibre needs about 200 ms for that round trip, and nothing can make it faster.', 'Every stage that needs a round trip now pays that distance: the handshake, the request and the download.'],
        co: ['tip', 'The fix is to move work closer to users: servers in more regions, and a CDN for static files.'],
        ch: ['+ User in Sydney', '+ Server in Virginia', '~ Round trip: 200 ms'], m: { dns: 20, connect: 400, request: 225, download: 60, total: 705 } },
      { s: 'Recap', c: 'recap', t: 'One request, start to finish', sc: recap,
        b: ['<ul class="takeaways"><li>DNS turns a name into an address, and the answer is cached.</li><li>A new connection costs round trips before any data moves.</li><li>The server often waits on a database; slow queries slow everything.</li><li>Distance adds a fixed cost to every round trip.</li><li>Add up the stages to see where time really goes.</li></ul>'],
        co: ['next', 'Next we look at latency more closely: why averages hide the slow requests your users actually feel.'],
        m: { dns: 20, connect: 60, request: 55, download: 20, total: 155 } }
    ]
  });
})();

// ---------- Latency & Throughput ----------
(() => {
  const mk = (o) => scene({
    users: crowd(0, 0, o.n || 8, o.users || 'Users'),
    q: queue(0, 5.4, o.q || 0, { dir: [0, 1], len: 4.4, kind: 'queue', label: o.q ? o.q + ' waiting' : '' }),
    srv: box(0, 13.4, { color: o.color || 'blue', label: o.label || 'App server', sub: o.sub || '4 cores', cpu: o.cpu, heat: o.heat || 0, tags: o.tags || [] }),
    ...(o.extra || {})
  }, {
    us: ln('users', 'srv', { heads: 'end', label: o.linkLabel }), ...(o.links || {})
  }, o.flows || [fl('us', { bounce: true, rate: o.rate || 1.2, kind: 'req' })]);

  const two = mk({ cpu: .1, rate: 1, extra: { p: panel(5, 12, 'Two numbers', ['latency     how long one request takes', 'throughput  requests finished per second'], { dx: 20, dy: -30 }) } });
  const busier = mk({ n: 18, cpu: .7, rate: 4, q: 2, flows: [fl('us', { bounce: true, rate: 3.5 }), fl('us', { bounce: true, rate: .5, kind: 'slow', hold: .9 })] });
  const hockey = mk({ n: 30, cpu: .96, heat: .7, rate: 6, q: 9, extra: { p: panel(5, 12, 'Wait time vs busy', [], { chart: 'hockey', marker: .96, dx: 26, dy: -60, w: 190 }) }, flows: [fl('us', { bounce: true, rate: 3, hold: 1.4, kind: 'slow' }), fl('us', { rate: 3, kind: 'req' })] });
  const avg = mk({ n: 18, cpu: .7, rate: 3.5, q: 2, extra: { p: panel(5, 12, '100 requests', ['90 × fast      ~ 120 ms', ' 9 × slower    ~ 400 ms', '! 1 × very slow  ~ 2 s', '= average  ≈ 160 ms', '# the average hides the slow ones'], { dx: 26, dy: -60 }) }, flows: [fl('us', { bounce: true, rate: 3 }), fl('us', { bounce: true, rate: .4, kind: 'slow', hold: 1.2 })] });
  const capacity = mk({ n: 18, cpu: .35, rate: 3.5, sub: '8 cores', color: 'green', tags: [tg('4 → 8 cores', 'green', 'cpu')] });
  const distance = scene({
    ny: zone(-4, -5, 4, 5, 'New York', 'blue'), ld: zone(-4, 13, 4, 23, 'London', 'violet'),
    users: crowd(0, 0, 8, 'Users'),
    srv: box(0, 18, { color: 'green', label: 'App server', sub: '8 cores', cpu: .35 })
  }, { us: ln('users', 'srv', { heads: 'both', label: '+75 ms per round trip', labelTone: 'amber', labelIcon: 'globe' }) },
  [fl('us', { bounce: true, rate: 2, speed: .5 })]);
  const flight = mk({ n: 18, cpu: .35, rate: 6, sub: '8 cores', color: 'green', extra: { p: panel(5, 12, "Little's law", ['in flight = rate × time', '350 req/s × 0.12 s', '= ≈ 42 requests at once'], { dx: 26, dy: -40 }) }, flows: [fl('us', { bounce: true, rate: 6, speed: .7 })] });
  const fan = scene({
    users: crowd(-2, 0, 6, 'Users'),
    agg: box(-2, 9, { color: 'yellow', glyph: 'split', label: 'Search', sub: 'waits for all' }),
    i1: box(-9, 17, { scale: .6, color: 'blue', glyph: 'database', label: 'Index 1' }),
    i2: box(-5, 18, { scale: .6, color: 'blue', glyph: 'database', label: 'Index 2' }),
    i3: box(-1, 19, { scale: .6, color: 'blue', glyph: 'database', label: 'Index 3' }),
    i4: box(3, 20, { scale: .6, color: 'blue', glyph: 'database', label: 'Index 4' }),
    i5: box(7, 21, { scale: .6, color: 'blue', glyph: 'database', label: 'Index 5' }),
    i6: box(11, 22, { scale: .6, color: 'orange', glyph: 'database', label: 'Index 6', heat: .5, tags: [tg('slow · 900 ms', 'red', 'hourglass')] }),
    more: note(13, 24, '… 100 index servers', { tone: 'gray' })
  }, {
    ua: ln('users', 'agg', { heads: 'both' }),
    a1: ln('agg', 'i1', { heads: 'none' }), a2: ln('agg', 'i2', { heads: 'none' }), a3: ln('agg', 'i3', { heads: 'none' }),
    a4: ln('agg', 'i4', { heads: 'none' }), a5: ln('agg', 'i5', { heads: 'none' }), a6: ln('agg', 'i6', { heads: 'none', tone: 'amber' })
  }, [fl('ua', { bounce: true, rate: .6, hold: 1.6 }), ...['a1', 'a2', 'a3', 'a4', 'a5'].map(a => fl(a, { bounce: true, rate: .5 })), fl('a6', { bounce: true, kind: 'slow', rate: .5, hold: 1.2, speed: .6 })]);
  const batch = scene({
    users: crowd(0, 0, 10, 'Events'),
    buf: queue(0, 4.6, 7, { dir: [0, 1], len: 5, kind: 'req', label: 'batch of 100' }),
    srv: box(0, 13, { color: 'green', label: 'Writer', sub: '1 write / 50 ms', cpu: .35 }),
    db: dbx(6, 19, { label: 'Database' })
  }, { us: ln('users', 'srv'), sd: ln('srv', 'db', { label: '100 rows at once', labelTone: 'green' }) },
  [fl('us', { rate: 5, speed: 1.2 }), fl('sd', { kind: 'heavy', rate: .7, speed: .8 })]);
  const recap = mk({ n: 18, cpu: .35, rate: 3.5, sub: '8 cores', color: 'green', extra: { p: panel(5, 12, 'Remember', ['p50  the typical user', 'p99  the unlucky 1 in 100', 'throughput  work per second', '# keep servers below ~70% busy'], { dx: 26, dy: -50 }) } });

  defineLesson('latency', {
    summary: 'Measure how fast a system feels and how much it can handle, and learn why the slowest requests matter most.',
    minutes: 11, level: 'beginner',
    metrics: ['p50', 'p99', 'throughput', 'util'],
    legend: ['req', 'res', ['slow', 'slow request'], ['queue', 'waiting in queue']],
    goals: [['The difference between latency and throughput', 0], ['Why waiting time explodes as a server gets busy', 2], ['Why percentiles beat averages', 3], ['How distance sets a minimum latency', 5], ['How fan-out makes tail latency everyone’s problem', 7]],
    steps: [
      { s: 'Two numbers', c: 'setup', t: 'Two numbers describe speed', sc: two,
        b: ['<b>Latency</b> is how long one request takes, start to finish. <b>Throughput</b> is how many requests the system finishes every second.', 'They are related but not the same: a highway can carry lots of cars (throughput) while each trip still takes an hour (latency).'],
        m: { p50: 120, p99: 180, throughput: 50, util: 10 } },
      { s: 'Busier', c: 'problem', t: 'More traffic arrives', sc: busier,
        b: ['Traffic grows to 350 requests per second and the server is now 70% busy. Most requests still feel fast, but some arrive while the cores are occupied and must wait their turn.', 'The typical request slows a little. The slowest ones slow a lot.'],
        co: ['tip', 'p50 is the middle request: half are faster. p99 is the request slower than 99 out of 100. It is what your unluckiest users feel.'],
        ch: ['+ Requests wait in a queue', '~ 50 → 350 req/s'], m: { p50: 160, p99: 600, throughput: 350, util: 70 } },
      { s: 'Hockey stick', c: 'problem', t: 'Waiting explodes near 100%', sc: hockey,
        b: ['Push utilisation to 96% and the queue grows much faster than the traffic did. Each new request waits behind everyone already in line.', 'Throughput barely rises, because the server was already nearly full, yet p99 jumps to seconds.'],
        co: ['warn', 'Queueing time follows a hockey-stick curve. Running servers “efficiently” near 100% busy makes them painfully slow.'],
        ch: ['~ Utilisation 70% → 96%', '+ Long queue'], m: { p50: 900, p99: 4200, throughput: 480, util: 96 } },
      { s: 'Averages lie', c: 'insight', t: 'Why averages hide the pain', sc: avg,
        b: ['Back at 70% load, imagine 100 requests: 90 take 120 ms, 9 take 400 ms and one takes 2 seconds. The average comes out around 160 ms, which sounds fine.', 'But a user loading a page makes many requests, so they hit the slow tail far more often than “1 in 100” suggests.'],
        co: ['warn', 'Always look at p95 or p99 alongside p50. An average can stay flat while real users suffer.'],
        m: { p50: 160, p99: 600, throughput: 350, util: 70 } },
      { s: 'Add capacity', c: 'solution', t: 'Add capacity to shrink the queue', sc: capacity,
        b: ['Give the server 8 cores instead of 4. The same 350 requests per second now keep it only 35% busy.', 'Requests rarely find every core occupied, so the queue disappears and p99 drops back near p50.'],
        co: ['tip', 'A common rule of thumb is to plan for 60–70% peak utilisation, leaving room for bursts.'],
        ch: ['~ 4 → 8 cores', '− Queue'], m: { p50: 120, p99: 190, throughput: 350, util: 35 } },
      { s: 'Distance', c: 'insight', t: 'Distance sets a floor', sc: distance,
        b: ['Move the server from New York to London. Nothing about the code changed, but every round trip now crosses an ocean and adds about 75 ms.', 'No amount of CPU fixes this. Only moving the work closer to users does.'],
        ch: ['~ Server moved to London', '~ +75 ms per round trip'], m: { p50: 195, p99: 265, throughput: 350, util: 35 } },
      { s: 'In flight', c: 'insight', t: 'How many requests are in flight?', sc: flight,
        b: ['If 350 requests arrive each second and each takes 0.12 s, then about 42 are being worked on at any moment. This is Little’s law: in flight = rate × time.', 'It tells you how many threads, connections or workers you need.'],
        co: ['tip', 'If latency doubles while traffic stays the same, you need twice as many connections open. Slow downstream services eat your resources.'],
        m: { p50: 120, p99: 190, throughput: 350, util: 35 } },
      { s: 'Fan-out', c: 'problem', t: 'Fan-out: waiting for the slowest', sc: fan,
        b: ['A search asks 100 index servers in parallel and can only answer once all have replied. Each server is slow only 1% of the time.', 'With 100 of them, almost every search hits at least one slow server, so the user sees the tail latency on nearly every request.'],
        co: ['tip', 'Common fixes: send a backup request if one is late, or answer with partial results after a deadline.'],
        ch: ['+ Search fans out to 100 index servers', '~ One slow server delays the whole reply'], m: { p50: 380, p99: 900, throughput: 350, util: 40 } },
      { s: 'Batching', c: 'tradeoff', t: 'Batching trades latency for throughput', sc: batch,
        b: ['Instead of writing every event as it arrives, a writer collects 100 and saves them together every 50 ms. Each database trip now carries a hundred rows.', 'Throughput jumps enormously, but each event waits a little before it is written.'],
        co: ['insight', 'Latency and throughput often pull against each other. Batching, buffering and compression all buy throughput with a bit of waiting.'],
        ch: ['+ Buffer of 100 events', '~ 1 write per 50 ms'], m: { p50: 140, p99: 210, throughput: 50000, util: 35 } },
      { s: 'Recap', c: 'recap', t: 'Latency and throughput in short', sc: recap,
        b: ['<ul class="takeaways"><li>Latency is time per request; throughput is requests per second.</li><li>Waiting time grows sharply as a server nears full use.</li><li>Report p50 and p99, never only the average.</li><li>Distance adds latency that more hardware cannot remove.</li><li>Fan-out turns rare slowness into common slowness.</li></ul>'],
        co: ['next', 'Next: back-of-the-envelope maths, so you can size a system before you build it.'],
        m: { p50: 120, p99: 190, throughput: 350, util: 35 } }
    ]
  });
})();

// ---------- Napkin Math ----------
(() => {
  const P = (title, lines, o = {}) => panel(6, 8, title, lines, { dx: 34, dy: -70, icon: o.icon || 'sigma', ...o });
  const users = crowd(0, 0, 14, '10 M daily users');
  const srv = (n, o = {}) => {
    const out = {};
    for (let i = 0; i < n; i++) out['s' + i] = box(-4 + (i % 5) * 2.8, 10 + Math.floor(i / 5) * 3.4 + (i % 5) * 0.6, { scale: .5, color: o.color || 'blue', label: '', glyph: 'server' });
    return out;
  };
  const q = scene({ users, p: P('The question', ['10 million people use the app each day.', 'How many servers?', 'How much storage?', 'How much bandwidth?']) });
  const rps = scene({ users, srvA: box(0, 11, { label: 'App', color: 'blue' }), p: P('Requests per second', ['10 M users × 20 requests', '= 200 M requests / day', '÷ 86,400 seconds in a day', '= ≈ 2,300 requests / s']) },
    { u: ln('users', 'srvA') }, [fl('u', { rate: 3 })]);
  const peak = scene({ users: crowd(0, 0, 26, 'Evening peak', { labelTone: 'amber' }), srvA: box(0, 11, { label: 'App', color: 'orange', cpu: .95 }), p: P('Plan for the peak', ['Traffic is not flat over the day.', 'Evening peak ≈ 3 × the average', '= ≈ 7,000 requests / s'], { chart: 'daily', dy: -110 }) },
    { u: ln('users', 'srvA') }, [fl('u', { rate: 6 }), fl('u', { rate: 1, kind: 'fail' })]);
  const servers = scene({ users, ...srv(10), p: P('How many servers?', ['One server handles ≈ 1,000 req/s', '7,000 peak ÷ 1,000 = 7', '+ headroom to stay below 70% busy', '= 10 servers'], { icon: 'server' }) },
    { u: ln('users', 's2', { label: '7,000 req/s at peak' }) }, [fl('u', { rate: 4 })]);
  const storage = scene({ users, d1: dbx(0, 12, { label: 'Storage', tags: [tg('2 TB / day', 'violet', 'database')] }), p: P('Storage', ['2 M uploads / day × 1 MB = 2 TB / day', '× 365 days = 730 TB / year', '× 3 copies for safety', '= ≈ 2 PB stored per year'], { icon: 'database' }) },
    { u: ln('users', 'd1', { kind: 'write' }) }, [fl('u', { kind: 'write', rate: 2 })]);
  const bw = scene({ users, cdn: box(0, 11, { color: 'teal', glyph: 'cloud', label: 'CDN', tags: [tg('serves most bytes', 'teal')] }), p: P('Bandwidth', ['200 M page views × 1 MB', '= 200 TB / day downloaded', '÷ 86,400 s ≈ 2.3 GB/s', '= ≈ 16 Gbit/s on average', '# most of it from a CDN'], { icon: 'network' }) },
    { u: ln('cdn', 'users', { label: 'bytes out' }) }, [fl('u', { kind: 'res', rate: 4, speed: 1.3 })]);
  const cache = scene({ users, c: box(0, 11, { color: 'orange', glyph: 'zap', label: 'Cache', tags: [tg('~21 GB', 'amber', 'layers')] }), d1: dbx(6, 17, { label: 'Database', scale: .8 }), p: P('Cache size', ['Hot data: 20% of daily items', '200 M views → ≈ 20 M hot items', '× 1 KB each ≈ 20 GB', '= fits in RAM on one machine'], { icon: 'zap' }) },
    { u: ln('users', 'c', { heads: 'both' }), cd: ln('c', 'd1', { style: 'dashed' }) }, [fl('u', { bounce: true, rate: 3 }), fl('cd', { bounce: true, rate: .3 })]);
  const numbers = scene({ p: panel(0, 0, 'Numbers worth knowing', ['Read 1 MB from RAM         ≈ 0.01 ms', 'Round trip in a data centre ≈ 0.5 ms', 'Read 1 MB from SSD         ≈ 0.2 ms', 'Disk seek (spinning)       ≈ 10 ms', 'Round trip across a continent ≈ 70 ms', 'Round trip across an ocean ≈ 150 ms', '= seconds in a day ≈ 86,400 ≈ 10⁵'], { icon: 'gauge', dx: -150, dy: -90 }) });
  const recap = scene({ users, ...srv(10), p: P('The estimate', ['2,300 req/s average · 7,000 at peak', '10 servers with headroom', '730 TB / year (×3 copies)', '≈ 16 Gbit/s, mostly via CDN', '≈ 21 GB of hot data to cache'], { icon: 'listOrdered' }) }, { u: ln('users', 's2') }, [fl('u', { rate: 3 })]);

  defineLesson('napkin-math', {
    summary: 'Turn a vague number of users into concrete requests per second, servers, storage and bandwidth using quick, rounded arithmetic.',
    minutes: 10, level: 'beginner',
    metrics: ['dau', 'avg', 'peak', 'servers', 'storage'],
    legend: ['req', ['fail', 'dropped at peak']],
    goals: [['Convert daily users into requests per second', 1], ['Why you size for the peak, not the average', 2], ['Estimate servers and yearly storage', 4], ['Size a cache from the share of hot data', 6], ['Use a few memorised numbers to sanity-check designs', 7]],
    steps: [
      { s: 'The question', c: 'problem', t: 'How big does this need to be?', sc: q,
        b: ['You are told the app has 10 million daily users. Before choosing any technology you need a feeling for scale: is this one server or a thousand?', 'Napkin maths answers that in minutes using round numbers. Being within a factor of two is plenty.'],
        m: { dau: '10 M', avg: '?', peak: '?', servers: '?', storage: '?' } },
      { s: 'Requests/s', c: 'technique', t: 'From users to requests per second', sc: rps,
        b: ['Assume each user makes about 20 requests a day. That is 200 million requests. A day has 86,400 seconds, call it 100,000 for easy maths.', '200 million ÷ 86,400 ≈ 2,300 requests per second on average.'],
        co: ['tip', 'Round aggressively. 86,400 ≈ 10⁵ makes most daily-to-per-second conversions a single division.'],
        ch: ['+ 20 requests per user per day'], m: { dau: '10 M', avg: 2300, peak: '?', servers: '?', storage: '?' } },
      { s: 'Peak', c: 'insight', t: 'Traffic is not flat', sc: peak,
        b: ['People use apps in waves: quiet at night, busy in the evening. The busiest hour is often two to three times the daily average.', 'If you size for 2,300 requests per second, the evening rush will overwhelm you. Plan for about 7,000.'],
        co: ['warn', 'Designing for the average guarantees an outage at peak. Always ask “what is the busiest minute?”.'],
        ch: ['~ Peak ≈ 3 × average'], m: { dau: '10 M', avg: 2300, peak: 7000, servers: '?', storage: '?' } },
      { s: 'Servers', c: 'solution', t: 'From requests to servers', sc: servers,
        b: ['Suppose one app server comfortably handles 1,000 requests per second. 7,000 at peak needs 7 servers running flat out.', 'Leave headroom so each stays below about 70% busy, and survive one failing: 10 servers.'],
        co: ['tip', 'Measure the per-server number with a load test. Everything else in the estimate builds on it.'],
        ch: ['+ 10 app servers'], m: { dau: '10 M', avg: 2300, peak: 7000, servers: 10, storage: '?' } },
      { s: 'Storage', c: 'technique', t: 'How much data piles up?', sc: storage,
        b: ['If 2 million photos are uploaded each day at about 1 MB each, that is 2 TB a day, or 730 TB a year.', 'Real systems keep three copies for safety, so plan for about 2 PB of disk per year.'],
        co: ['insight', 'Storage grows forever while traffic goes up and down. Old data is usually what drives cost.'],
        ch: ['+ 2 TB of new data per day', '~ × 3 copies'], m: { dau: '10 M', avg: 2300, peak: 7000, servers: 10, storage: 730 } },
      { s: 'Bandwidth', c: 'technique', t: 'How many bytes leave?', sc: bw,
        b: ['If the 200 million daily requests each return about 1 MB, the app sends 200 TB a day, roughly 2.3 GB every second.', 'That is around 16 Gbit/s on average, far more than an app server should push. Images and video belong on a CDN.'],
        co: ['insight', 'Bandwidth is usually what tells you that you need a CDN.'],
        ch: ['+ CDN for large files'], m: { dau: '10 M', avg: 2300, peak: 7000, servers: 10, storage: 730 } },
      { s: 'Cache size', c: 'technique', t: 'How big should the cache be?', sc: cache,
        b: ['Usage is uneven: a small share of items gets most of the reads. Caching the hottest 20% often serves most requests.', 'About 20 million hot items at 1 KB each is roughly 20 GB, which fits in the memory of a single machine.'],
        co: ['tip', 'The 80/20 rule is a good starting guess for how much data is “hot”.'],
        ch: ['+ Cache (~21 GB)'], m: { dau: '10 M', avg: 2300, peak: 7000, servers: 10, storage: 730 } },
      { s: 'Numbers', c: 'insight', t: 'A few numbers to remember', sc: numbers,
        b: ['Memory is fast, disks are slower, networks across oceans are slowest. Knowing the rough size of each lets you spot impossible designs quickly.', 'For example, a page that needs ten sequential round trips across an ocean cannot load in under a second.'],
        m: { dau: '10 M', avg: 2300, peak: 7000, servers: 10, storage: 730 } },
      { s: 'Recap', c: 'recap', t: 'The finished estimate', sc: recap,
        b: ['<ul class="takeaways"><li>Daily totals ÷ 86,400 ≈ per-second rates.</li><li>Multiply by 2–3 for peak traffic.</li><li>Divide peak by per-server capacity, then add headroom.</li><li>Storage = daily data × days × copies.</li><li>Round freely; you want the order of magnitude.</li></ul>'],
        co: ['next', 'Next chapter: what to do when one server is no longer enough.'],
        m: { dau: '10 M', avg: 2300, peak: 7000, servers: 10, storage: 730 } }
    ]
  });
})();
