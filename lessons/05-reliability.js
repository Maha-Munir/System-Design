// ==========================================
// CHAPTER 5 — RELIABILITY
// ==========================================

// ---------- Redundancy & Failover ----------
(() => {
  const users = crowd(0, 0, 12, 'Users');
  const one = (o = {}) => scene({
    users, app: box(0, 10, { color: 'blue', label: 'App server', ...(o.app || {}) }),
    db: dbx(0, 19, { label: 'Database', ...(o.db || {}) }), ...(o.extra || {})
  }, { ua: ln('users', 'app', { heads: 'both' }), ad: ln('app', 'db', { heads: 'both' }) }, o.f || [fl('ua ad', { bounce: true, rate: 1.4 })]);
  const two = (o = {}) => {
    const e = {
      users, lb: box(0, 7, { color: 'yellow', glyph: 'split', label: 'Load balancer', w: 1.9, h: 1.4, ...(o.lb || {}) }),
      a1: box(-4, 13, { scale: .7, color: 'blue', label: 'App 1', ...(o.a1 || {}) }), a2: box(4, 14, { scale: .7, color: 'blue', label: 'App 2', ...(o.a2 || {}) }),
      db: dbx(-3, 21, { label: o.dbLabel || 'Primary DB', scale: .85, labelBelow: true, ...(o.db || {}) }),
      ...(o.replica ? { rp: dbx(5, 22, { label: o.rpLabel || 'Replica', scale: .85, labelBelow: true, color: 'teal', ...(o.rp || {}) }) } : {}),
      ...(o.extra || {})
    };
    const l = { ul: ln('users', 'lb', { heads: 'both' }), l1: ln('lb', 'a1', { heads: 'both', style: o.a1 && o.a1.dead ? 'off' : 'solid' }), l2: ln('lb', 'a2', { heads: 'both' }) };
    const toRp = o.promote;
    l.d1 = ln('a1', toRp ? 'rp' : 'db', { heads: 'both', style: o.a1 && o.a1.dead ? 'off' : 'solid' });
    l.d2 = ln('a2', toRp ? 'rp' : 'db', { heads: 'both' });
    if (o.replica) l.rep = ln(toRp ? 'rp' : 'db', toRp ? 'db' : 'rp', { style: 'dashed', label: o.repLabel || 'replicates', tone: o.repTone, heads: 'end' });
    Object.assign(l, o.links || {});
    const f = o.f || [fl('ul l1 d1', { bounce: true, rate: .9 }), fl('ul l2 d2', { bounce: true, rate: .9, delay: .5 }), ...(o.replica ? [fl('rep', { kind: 'write', rate: .7 })] : [])];
    return scene(e, l, f);
  };
  const az = (x0, y0, x1, y1, n, tone) => zone(x0, y0, x1, y1, n, tone);
  const multiZone = (o = {}) => scene({
    users: crowd(0, -2, 12, 'Users'),
    lb: box(0, 5, { color: 'yellow', glyph: 'split', label: 'Load balancer', w: 1.9, h: 1.4 }),
    za: az(-9, 9, -1, 25, 'Zone A', o.downA ? 'red' : 'blue'), zb: az(1, 9, 9, 25, 'Zone B', 'blue'),
    a1: box(-5, 12, { scale: .65, color: 'blue', label: 'App', dead: o.downA }), a2: box(5, 13, { scale: .65, color: 'blue', label: 'App' }),
    d1: dbx(-5, 20, { label: o.downA ? 'Old primary' : 'Primary', scale: .75, labelBelow: true, dead: o.downA }),
    d2: dbx(5, 21, { label: o.downA ? 'New primary' : 'Standby', scale: .75, labelBelow: true, color: o.downA ? 'violet' : 'teal' }),
    ...(o.extra || {})
  }, {
    ul: ln('users', 'lb', { heads: 'both' }), l1: ln('lb', 'a1', { heads: 'both', style: o.downA ? 'off' : 'solid' }), l2: ln('lb', 'a2', { heads: 'both' }),
    q1: ln('a1', 'd1', { heads: 'both', style: o.downA ? 'off' : 'solid' }), q2: ln('a2', o.downA ? 'd2' : 'd1', { heads: 'both' }),
    rep: o.downA ? null : ln('d1', 'd2', { style: 'dashed', label: 'sync copy', heads: 'end' })
  }, o.downA ? [fl('ul l2 q2', { bounce: true, rate: 1.6 })] : [fl('ul l1 q1', { bounce: true, rate: .8 }), fl('ul l2 q2', { bounce: true, rate: .8, delay: .4 }), fl('rep', { kind: 'write', rate: .6 })]);

  const s1 = one({ extra: { n: note(6, 6, 'one of everything', { tone: 'amber', icon: 'alert', z: 2 }) } });
  const s2 = one({ app: { dead: true }, f: [fl('ua', { kind: 'fail', rate: 1.4 })] });
  const s3 = two({});
  const s4 = two({ db: { dead: true }, a1: { tags: [tg('DB unreachable', 'red', 'alert')] }, f: [fl('ul l1', { bounce: true, rate: .7, back: 'fail' }), fl('d2', { kind: 'fail', rate: .7 })] });
  const s5 = two({ replica: true, repLabel: 'streams every write' });
  const s6 = two({ replica: true, promote: true, db: { dead: true }, rpLabel: 'Promoted primary', rp: { color: 'violet', tags: [tg('promoted in 30 s', 'green', 'flag')] }, repLabel: 'catch up later', repTone: 'red' });
  delete s6.links.rep; s6.flows = [fl('ul l1 d1', { bounce: true, rate: .9 }), fl('ul l2 d2', { bounce: true, rate: .9, delay: .5 })];
  const s7 = two({ replica: true, lb: { tags: [tg('check /health every 5 s', 'green', 'heartPulse')] },
    links: { h1: ln('lb', 'a1', { style: 'dashed' }), h2: ln('lb', 'a2', { style: 'dashed' }) },
    f: [fl('h1', { kind: 'ping', back: 'ping', bounce: true, rate: .5 }), fl('h2', { kind: 'ping', back: 'ping', bounce: true, rate: .5, delay: .25 }), fl('ul l2 d2', { bounce: true, rate: .8 })] });
  const s8 = two({ replica: true, db: { tags: [tg('still thinks it leads', 'red', 'alert')] }, rpLabel: 'Promoted too', rp: { color: 'violet', tags: [tg('also leading', 'red', 'alert')] }, repLabel: 'network split', repTone: 'red',
    extra: { n: note(1, 26, 'two primaries accept different writes', { tone: 'red', icon: 'split', z: 1 }) },
    f: [fl('ul l1 d1', { bounce: true, rate: .9, kind: 'write' }), fl('ul l2 d2', { bounce: true, rate: .9, delay: .5, kind: 'mine' })] });
  s8.links.rep.style = 'off'; s8.links.d2 = ln('a2', 'rp', { heads: 'both' });
  const s9 = multiZone({});
  const s10 = multiZone({ downA: true, extra: { n: note(-5, 27, 'whole data centre lost', { tone: 'red', icon: 'alert', z: 1 }) } });
  const s11 = scene({ p: panel(0, 0, 'Counting nines', ['99%      → 3.65 days down / year', '99.9%    → 8.8 hours', '99.99%   → 53 minutes', '99.999%  → 5 minutes', '# two parts in a row: multiply', '# 99.9% × 99.9% = 99.8%', '+ redundant pair: 1 − 0.001² ≈ 99.9999%'], { dx: -170, dy: -80, icon: 'heartPulse' }) });
  const s12 = ext(s9, { e: { p: panel(12, 4, 'Failover', ['find every single point of failure', 'run at least two of everything', 'health checks remove the dead', 'promote a replica automatically', 'fence the old leader', 'spread across zones'], { dx: 40, dy: -60, icon: 'shield' }) } });

  defineLesson('failover', {
    summary: 'Run spare copies of every part and switch to them automatically, so a single failure does not take the system down.',
    minutes: 13, level: 'intermediate',
    metrics: ['avail', 'downtime', 'spofs', 'survives'],
    legend: ['req', 'res', 'write', ['ping', 'health check'], 'fail'],
    goals: [['How to spot single points of failure', 0], ['How redundancy keeps traffic flowing', 2], ['How databases fail over to a replica', 5], ['What split brain is and how to prevent it', 7], ['How availability numbers add up', 10]],
    steps: [
      { s: 'One of each', c: 'setup', t: 'One of everything', sc: s1,
        b: ['One app server and one database. Simple and cheap, but every part is a <b>single point of failure</b>: if any one breaks, the whole site is down.', 'Hardware fails, deploys go wrong and machines need patching.'],
        m: { avail: '99%', downtime: '3.65 days', spofs: 2, survives: 'nothing' } },
      { s: 'Server dies', c: 'problem', t: 'The server dies', sc: s2,
        b: ['The app server’s disk fails. Every request now fails until someone notices, buys or provisions a new machine and deploys to it.', 'That is hours of downtime from one broken part.'],
        ch: ['− App server down'], m: { avail: '99%', downtime: '3.65 days', spofs: 2, survives: 'nothing' } },
      { s: 'Two servers', c: 'solution', t: 'Two servers behind a balancer', sc: s3,
        b: ['Run two stateless app servers behind a load balancer. If one dies, the other carries all traffic while the broken one is replaced.', 'Each server should be able to handle the full load on its own.'],
        co: ['tip', 'Load balancers themselves run in pairs, sharing one address.'],
        ch: ['+ Second app server', '+ Load balancer'], m: { avail: '99.5%', downtime: '1.8 days', spofs: 1, survives: 'a server' } },
      { s: 'DB is alone', c: 'problem', t: 'The database is still alone', sc: s4,
        b: ['The database fails, and both app servers have nothing to talk to. Redundancy in one layer does not help if the next layer is a single point of failure.'],
        ch: ['− Database down'], m: { avail: '99.5%', downtime: '1.8 days', spofs: 1, survives: 'a server' } },
      { s: 'Replica', c: 'solution', t: 'Keep a replica ready', sc: s5,
        b: ['Stream every write to a <b>replica</b> database on a different machine. It holds an up-to-date copy and is ready to take over.', 'The replica can also serve reads in the meantime.'],
        ch: ['+ Replica database'], m: { avail: '99.9%', downtime: '8.8 h', spofs: 0, survives: 'a server' } },
      { s: 'Failover', c: 'technique', t: 'Automatic failover', sc: s6,
        b: ['When the primary dies, a monitor notices, <b>promotes</b> the replica to primary and points the apps at it. With automation this takes about 30 seconds instead of an engineer’s night.', 'Writes not yet copied to the replica may be lost unless replication was synchronous.'],
        co: ['warn', 'Practise failover regularly. An untested failover is a guess.'],
        ch: ['~ Replica → primary'], m: { avail: '99.95%', downtime: '4.4 h', spofs: 0, survives: 'a server' } },
      { s: 'Health checks', c: 'technique', t: 'Noticing failure', sc: s7,
        b: ['The load balancer calls each server’s <code>/health</code> endpoint every few seconds. After a few failures in a row it stops sending traffic there.', 'Fast checks find failures quickly; too sensitive ones remove healthy servers during a brief hiccup.'],
        co: ['tip', 'A good health check tests that the server can really do its job, including reaching the database.'],
        ch: ['+ Health checks every 5 s'], m: { avail: '99.95%', downtime: '4.4 h', spofs: 0, survives: 'a server' } },
      { s: 'Split brain', c: 'problem', t: 'Two leaders at once', sc: s8,
        b: ['A network glitch cuts the primary off from the monitor, though it is still running. The replica is promoted, and now <b>two</b> databases accept writes that conflict.', 'This is <b>split brain</b>. The fix is fencing: the old leader must be cut off or shut down before a new one starts, usually decided by a majority vote.'],
        co: ['warn', 'Never let two nodes believe they are the leader. Consensus systems exist to prevent exactly this.'],
        m: { avail: '99.95%', downtime: '4.4 h', spofs: 0, survives: 'a server' } },
      { s: 'Zones', c: 'solution', t: 'Spread across zones', sc: s9,
        b: ['A power cut or flood can take out a whole data centre. Cloud regions offer several <b>availability zones</b>: separate buildings with their own power, a few kilometres apart.', 'Put copies of every layer in at least two zones.'],
        ch: ['+ Zone B', '~ Standby DB in another zone'], m: { avail: '99.99%', downtime: '53 min', spofs: 0, survives: 'a zone' } },
      { s: 'Zone outage', c: 'insight', t: 'Losing a whole zone', sc: s10,
        b: ['Zone A goes dark. Health checks remove its servers, the standby in zone B is promoted, and users keep going after a short blip.', 'For the rarer loss of a whole region, some systems also keep a copy in a second region.'],
        ch: ['− Zone A lost'], m: { avail: '99.99%', downtime: '53 min', spofs: 0, survives: 'a zone' } },
      { s: 'Nines', c: 'insight', t: 'Counting nines', sc: s11,
        b: ['Availability is quoted in “nines”. Each extra nine cuts allowed downtime by ten times, and usually costs far more.', 'Parts in a chain multiply their availability down; redundant copies multiply their failure chances down.'],
        co: ['tip', 'Choose a target that matches what users need. Not every system needs five nines.'],
        m: { avail: '99.99%', downtime: '53 min', spofs: 0, survives: 'a zone' } },
      { s: 'Recap', c: 'recap', t: 'Failover in short', sc: s12,
        b: ['<ul class="takeaways"><li>Find every single point of failure.</li><li>Run two or more of everything.</li><li>Health checks route around the dead.</li><li>Promote replicas automatically; fence old leaders.</li><li>Spread across zones; pick a realistic number of nines.</li></ul>'],
        co: ['next', 'Next: rate limiting, protecting the system from too much traffic.'],
        m: { avail: '99.99%', downtime: '53 min', spofs: 0, survives: 'a zone' } }
    ]
  });
})();

// ---------- Rate Limiting ----------
(() => {
  const mk = (o = {}) => scene({
    bot: box(-6, 0, { scale: .6, color: 'red', glyph: 'bot', label: 'Script' }),
    users: crowd(4, -1, 12, 'Real users'),
    ...(o.lim ? { lim: box(0, 8, { color: 'yellow', glyph: 'gauge', label: 'Rate limiter', w: 1.9, h: 1.4, ...(o.lim || {}) }) } : {}),
    api: box(0, o.lim ? 16 : 11, { color: 'blue', label: 'API', ...(o.api || {}) }),
    ...(o.extra || {})
  }, o.lim ? { bl: ln('bot', 'lim', { heads: 'both' }), ul: ln('users', 'lim', { heads: 'both' }), la: ln('lim', 'api', { heads: 'both' }), ...(o.links || {}) }
    : { ba: ln('bot', 'api', { heads: 'both' }), ua: ln('users', 'api', { heads: 'both' }) }, o.f);
  const s1 = mk({ api: { cpu: .98, heat: .6, tags: [tg('overloaded', 'red', 'alert')] }, f: [fl('ba', { kind: 'attack', rate: 8, speed: 1.4 }), fl('ua', { kind: 'fail', rate: 1 }), fl('ua', { bounce: true, kind: 'slow', rate: .6, delay: .5 })] });
  const limited = (lt, extra, more = {}) => mk({ lim: { tags: lt }, extra, ...more,
    f: more.f || [fl('bl', { kind: 'attack', rate: 8, speed: 1.4, bounce: true, back: 'fail' }), fl('ul la', { bounce: true, rate: 1.2 }), fl('bl la', { kind: 'attack', rate: .6, bounce: true })] });
  const s2 = limited([tg('100 req/min per API key', 'amber', 'key')]);
  const bucket = (x, y, n, lbl) => queue(x, y, n, { dir: [0, 1], len: 4.2, kind: 'res', label: lbl });
  const s3 = limited([tg('bucket: 100, +1.7/s', 'amber', 'gauge')], { b: bucket(-7, 9, 4, 'tokens'), p: panel(10, 4, 'Token bucket', ['each key has a bucket of tokens', 'a request spends one token', 'tokens refill at a steady rate', 'empty bucket → 429', '+ short bursts allowed'], { dx: 40, dy: -60, icon: 'gauge' }) });
  const s4 = scene({ p: panel(0, 0, 'Fixed window', ['limit: 100 per minute', '12:00:59  100 requests  ✓', '12:01:00  100 requests  ✓', '! 200 in two seconds', '# counters reset at the boundary'], { dx: -150, dy: -70, icon: 'clock' }) });
  const s5 = scene({ p: panel(0, 0, 'Sliding window', ['count requests in the LAST 60 s', 'at every moment', '12:01:00 → counts 12:00:00–12:01:00', '+ no burst at the boundary', '# approximate with two counters'], { dx: -150, dy: -70, icon: 'timer' }) });
  const s6 = scene({
    bot: box(-8, 0, { scale: .6, color: 'red', glyph: 'bot', label: 'Script' }), users: crowd(6, -1, 12, 'Real users'),
    l1: box(-4, 8, { scale: .65, color: 'yellow', glyph: 'gauge', label: 'Limiter 1' }), l2: box(4, 9, { scale: .65, color: 'yellow', glyph: 'gauge', label: 'Limiter 2' }),
    r: box(-1, 15, { color: 'red', glyph: 'database', label: 'Redis', w: 1.6, h: 1.2, tags: [tg('key 7: 64 / 100', 'violet', 'key')] }),
    api: box(8, 16, { color: 'blue', label: 'API', scale: .8 })
  }, { b1: ln('bot', 'l1', { heads: 'both' }), b2: ln('bot', 'l2', { heads: 'both' }), u2: ln('users', 'l2', { heads: 'both' }), r1: ln('l1', 'r', { heads: 'both', style: 'dashed', label: 'INCR' }), r2: ln('l2', 'r', { heads: 'both', style: 'dashed' }), a: ln('l2', 'api', { heads: 'both' }) },
    [fl('b1', { kind: 'attack', rate: 3, bounce: true, back: 'fail' }), fl('b2', { kind: 'attack', rate: 3, bounce: true, back: 'fail' }), fl('r1', { kind: 'write', rate: 1, bounce: true }), fl('r2', { kind: 'write', rate: 1, bounce: true }), fl('u2 a', { bounce: true, rate: 1 })]);
  const s7 = limited([tg('429 Too Many Requests', 'red', 'ban')], { p: panel(10, 4, 'Response', ['HTTP 429 Too Many Requests', 'Retry-After: 30', 'X-RateLimit-Remaining: 0', '+ well-behaved clients back off'], { dx: 40, dy: -60, icon: 'ban' }) });
  const s8 = limited([tg('cost-based limits', 'amber', 'scale')], { p: panel(10, 4, 'Different limits', ['login: 5 tries / min / account', 'search: 30 / min', 'read profile: 600 / min', 'paid plan: 10× higher', '# protect what is expensive'], { dx: 40, dy: -60, icon: 'scale' }) });
  const s9 = ext(s3, { e: { b: null, p: panel(10, 4, 'Rate limiting', ['limit per user or key', 'token bucket allows bursts', 'sliding windows avoid edge bursts', 'share counters across limiters', 'reply 429 with Retry-After', 'stricter limits on costly calls'], { dx: 40, dy: -60, icon: 'gauge' }) } });

  defineLesson('rate-limiting', {
    summary: 'Cap how fast each client can call you, so one runaway script cannot crowd out everyone else.',
    minutes: 10, level: 'intermediate',
    metrics: ['abuser', 'served', 'apiCpu', 'limited'],
    legend: ['req', 'res', ['attack', 'script traffic'], ['fail', 'rejected']],
    goals: [['Why a single client can take down an API', 0], ['How token buckets allow fair bursts', 2], ['How fixed and sliding windows differ', 3], ['How to share limits across servers', 5], ['How to tell clients to slow down', 6]],
    steps: [
      { s: 'Runaway', c: 'problem', t: 'One script, everyone suffers', sc: s1,
        b: ['A customer’s buggy script calls the API 2,000 times a second. The API is swamped; real users get slow pages and errors.', 'Nothing malicious, but the effect is the same as an attack.'],
        m: { abuser: 2000, served: 60, apiCpu: 98, limited: 0 } },
      { s: 'Limiter', c: 'solution', t: 'Limit each client', sc: s2,
        b: ['A <b>rate limiter</b> in front of the API counts requests per API key (or user, or IP). Once a key goes over its limit, further requests are rejected immediately, before they cost anything.', 'The script is held to its fair share; everyone else is served normally.'],
        ch: ['+ Rate limiter: 100/min per key'], m: { abuser: 2000, served: 100, apiCpu: 45, limited: 1998 } },
      { s: 'Token bucket', c: 'technique', t: 'The token bucket', sc: s3,
        b: ['The most common algorithm: each key has a bucket holding up to 100 tokens. Every request takes one; tokens drip back in at a steady rate.', 'A client that was quiet can burst briefly; a client that never stops is held to the refill rate.'],
        co: ['tip', 'Only two numbers per key are needed: tokens left and when the bucket was last refilled.'],
        m: { abuser: 2000, served: 100, apiCpu: 45, limited: 1998 } },
      { s: 'Fixed window', c: 'problem', t: 'Bursts at the boundary', sc: s4,
        b: ['A simpler approach counts requests per calendar minute. But a client can send 100 at 12:00:59 and 100 more at 12:01:00, twice the limit in two seconds.'],
        m: { abuser: 2000, served: 100, apiCpu: 52, limited: 1998 } },
      { s: 'Sliding window', c: 'technique', t: 'A sliding window', sc: s5,
        b: ['A <b>sliding window</b> counts requests in the last 60 seconds at every moment, so there is no boundary to exploit.', 'In practice it is approximated by blending the current and previous minute’s counters.'],
        m: { abuser: 2000, served: 100, apiCpu: 45, limited: 1998 } },
      { s: 'Many servers', c: 'technique', t: 'Limiting across servers', sc: s6,
        b: ['With several limiter instances, each one counting alone lets a client multiply its limit by spreading requests.', 'Keep the counters in a shared, fast store such as Redis, updated with an atomic increment.'],
        co: ['tip', 'If the shared store is unreachable, most systems choose to let traffic through rather than block everyone.'],
        ch: ['+ Shared counters in Redis'], m: { abuser: 2000, served: 100, apiCpu: 45, limited: 1998 } },
      { s: '429', c: 'technique', t: 'Telling clients to slow down', sc: s7,
        b: ['Rejected requests get <code>429 Too Many Requests</code> with a <code>Retry-After</code> header. Headers also show the remaining allowance.', 'Good clients slow down instead of hammering the API with immediate retries.'],
        m: { abuser: 2000, served: 100, apiCpu: 45, limited: 1998 } },
      { s: 'Costs', c: 'insight', t: 'Not every request costs the same', sc: s8,
        b: ['Set limits by cost and risk: strict limits on login attempts to stop password guessing, generous ones on cheap reads, higher ones for paying customers.'],
        co: ['insight', 'Rate limiting is both a fairness tool and a security tool.'],
        m: { abuser: 2000, served: 100, apiCpu: 40, limited: 1998 } },
      { s: 'Recap', c: 'recap', t: 'Rate limiting in short', sc: s9,
        b: ['<ul class="takeaways"><li>Limit each client so one cannot hurt all.</li><li>Token buckets allow fair bursts.</li><li>Sliding windows avoid boundary bursts.</li><li>Share counters across servers.</li><li>Reply 429 with Retry-After; tune limits per endpoint.</li></ul>'],
        co: ['next', 'Next: timeouts and retries, for when the things you call are slow.'],
        m: { abuser: 2000, served: 100, apiCpu: 45, limited: 1998 } }
    ]
  });
})();

// ---------- Timeouts & Retries ----------
(() => {
  const mk = (o = {}) => scene({
    users: crowd(0, 0, 12, 'Shoppers'),
    ord: box(0, 9, { color: 'blue', glyph: 'cart', label: 'Orders', ...(o.ord || {}) }),
    pay: box(0, 18, { color: 'pink', glyph: 'creditCard', label: 'Payments', ...(o.pay || {}) }),
    ...(o.cb ? { cb: box(5, 13.5, { scale: .55, color: o.cbOpen ? 'red' : 'green', glyph: 'zap', label: o.cbOpen ? 'Open' : 'Closed', tags: [tg('circuit breaker', o.cbOpen ? 'red' : 'green', 'zap')] }) } : {}),
    ...(o.extra || {})
  }, { uo: ln('users', 'ord', { heads: 'both' }), op: ln('ord', 'pay', { heads: 'both', label: o.label, style: o.opStyle || 'solid', tone: o.opTone }), ...(o.links || {}) }, o.f);
  const s1 = mk({ pay: { cpu: .9, tags: [tg('responding in 30 s', 'amber', 'hourglass')] }, f: [fl('uo op', { bounce: true, rate: .8, kind: 'slow', hold: 2, speed: .6 })] });
  const s2 = mk({ ord: { cpu: 1, heat: .6, tags: [tg('200 / 200 threads waiting', 'red', 'hourglass')] }, pay: { cpu: .95, tags: [tg('slow', 'amber', 'hourglass')] }, f: [fl('uo', { kind: 'fail', rate: 1.5 }), fl('op', { kind: 'slow', rate: 2, hold: 3, speed: .4 })] });
  const s3 = mk({ label: 'timeout: 2 s', ord: { tags: [tg('gives up after 2 s', 'green', 'timer')] }, pay: { tags: [tg('slow', 'amber', 'hourglass')] }, f: [fl('uo', { bounce: true, rate: 1, back: 'res' }), fl('op', { kind: 'slow', rate: 1, bounce: true, back: 'fail', hold: .8 })] });
  const s4 = mk({ label: 'retry once', pay: { tags: [tg('brief hiccup', 'amber', 'activity')] }, f: [fl('uo', { bounce: true, rate: .8 }), fl('op', { kind: 'fail', rate: .8 }), fl('op', { kind: 'retry', rate: .8, bounce: true, delay: .6 })] });
  const s5 = scene({
    users: crowd(0, 0, 12, 'Shoppers'),
    o1: box(-5, 9, { scale: .65, color: 'blue', glyph: 'cart', label: 'Orders 1' }), o2: box(0, 10, { scale: .65, color: 'blue', glyph: 'cart', label: 'Orders 2' }), o3: box(5, 11, { scale: .65, color: 'blue', glyph: 'cart', label: 'Orders 3' }),
    pay: box(0, 19, { color: 'pink', glyph: 'creditCard', label: 'Payments', cpu: 1, heat: .7, tags: [tg('5× normal load', 'red', 'alert')] })
  }, { u1: ln('users', 'o1'), u2: ln('users', 'o2'), u3: ln('users', 'o3'), p1: ln('o1', 'pay', { label: 'retry ×5' }), p2: ln('o2', 'pay'), p3: ln('o3', 'pay') },
    [fl('u1', { rate: 1 }), fl('u2', { rate: 1 }), fl('u3', { rate: 1 }), ...['p1', 'p2', 'p3'].map(l => fl(l, { kind: 'retry', rate: 4, speed: 1.3 }))]);
  const s6 = mk({ label: 'wait 1 s, 2 s, 4 s + random', extra: { p: panel(8, 4, 'Backoff', ['try 1 → fail → wait ~1 s', 'try 2 → fail → wait ~2 s', 'try 3 → fail → wait ~4 s', '+ jitter: add randomness', '# clients do not retry in sync'], { dx: 40, dy: -60, icon: 'timer' }) },
    f: [fl('uo', { bounce: true, rate: .8 }), fl('op', { kind: 'retry', rate: .5, bounce: true }), fl('op', { kind: 'retry', rate: .25, delay: 1.2 })] });
  const s7 = mk({ label: 'retries ≤ 10% of calls', extra: { p: panel(8, 4, 'Retry rules', ['retry only temporary errors', '  (timeouts, 503) not 400s', 'cap total retries: a budget', 'retry at ONE layer only', '! layers × retries multiply'], { dx: 40, dy: -60, icon: 'refresh' }) } });
  const s8 = mk({ label: 'Idempotency-Key: a81f', pay: { tags: [tg('seen a81f → same result', 'green', 'key')] }, extra: { n: note(-6, 15, 'retried charge, charged once', { tone: 'green', icon: 'check', z: 2 }) },
    f: [fl('uo', { bounce: true, rate: .8 }), fl('op', { kind: 'retry', rate: .6, bounce: true }), fl('op', { kind: 'retry', rate: .6, bounce: true, delay: .9 })] });
  const s9 = mk({ cb: true, cbOpen: true, label: 'not called', opStyle: 'off', pay: { dead: true }, ord: { tags: [tg('fails fast in 1 ms', 'green', 'zap')] },
    f: [fl('uo', { bounce: true, rate: 1.2, back: 'fail' })] });
  const s10 = mk({ cb: true, cbOpen: true, opStyle: 'off', pay: { dead: true }, ord: { tags: [tg('“pay on delivery” fallback', 'green', 'undo')] },
    extra: { p: panel(8, 2, 'Bulkheads', ['payments calls: max 40 threads', 'search calls: max 40 threads', '+ one slow dependency cannot', '  use up every thread'], { dx: 40, dy: -60, icon: 'boxes' }) },
    f: [fl('uo', { bounce: true, rate: 1.2 })] });
  const s11 = ext(mk({ cb: true }), { e: { p: panel(8, 2, 'Timeouts & retries', ['every remote call gets a timeout', 'retry blips with backoff + jitter', 'retry only safe, temporary errors', 'idempotency keys stop double effects', 'circuit breakers fail fast', 'fallbacks and bulkheads'], { dx: 40, dy: -60, icon: 'timer' }) }, f: [fl('uo op', { bounce: true, rate: 1 })] });

  defineLesson('timeouts', {
    summary: 'Stop slow dependencies from dragging everything down, and retry failures without making them worse.',
    minutes: 12, level: 'intermediate',
    metrics: ['success', 'payLoad', 'threads'],
    legend: ['req', 'res', ['slow', 'slow call'], 'retry', 'fail'],
    goals: [['How one slow dependency spreads failure', 1], ['Why every call needs a timeout', 2], ['How retries can cause a storm', 4], ['How backoff, jitter and idempotency help', 5], ['How circuit breakers fail fast', 8]],
    steps: [
      { s: 'Slow payments', c: 'setup', t: 'A dependency gets slow', sc: s1,
        b: ['Orders calls Payments for every checkout. Today Payments is struggling and taking 30 seconds to answer.', 'It is not down, just slow, and that turns out to be worse.'],
        m: { success: 70, payLoad: '1×', threads: '120 / 200' } },
      { s: 'Pile-up', c: 'problem', t: 'Waiting forever', sc: s2,
        b: ['Each checkout holds an Orders thread while it waits. Soon all 200 threads are stuck waiting on Payments, and Orders cannot serve anything, even pages that never touch payments.', 'A slow dependency has turned into a full outage.'],
        m: { success: 0, payLoad: '1×', threads: '200 / 200' } },
      { s: 'Timeouts', c: 'solution', t: 'Give up after a while', sc: s3,
        b: ['Give every remote call a <b>timeout</b>. After 2 seconds Orders stops waiting, frees the thread and shows the user an error for that checkout only.', 'Orders stays alive for everything else.'],
        co: ['tip', 'Base the timeout on how long the call normally takes, such as a little above its 99th percentile.'],
        ch: ['+ 2 s timeout on payment calls'], m: { success: 70, payLoad: '1×', threads: '60 / 200' } },
      { s: 'Retries', c: 'technique', t: 'Retry brief failures', sc: s4,
        b: ['Many failures are momentary: a dropped connection, a server restarting. Trying again once usually works.', 'One retry lifts successful checkouts noticeably.'],
        ch: ['+ Retry once'], m: { success: 95, payLoad: '1.1×', threads: '60 / 200' } },
      { s: 'Retry storm', c: 'problem', t: 'Retries make it worse', sc: s5,
        b: ['When Payments is overloaded, retries are extra load on something already drowning. If every caller retries five times at once, Payments receives five times its normal traffic and never recovers.', 'This is a <b>retry storm</b>.'],
        co: ['warn', 'If three layers each retry three times, one user click can become 27 calls at the bottom.'],
        m: { success: 20, payLoad: '5×', threads: '200 / 200' } },
      { s: 'Backoff', c: 'solution', t: 'Back off, with jitter', sc: s6,
        b: ['Wait longer after each failure: about 1, then 2, then 4 seconds (<b>exponential backoff</b>). Add randomness (<b>jitter</b>) so thousands of clients do not all retry at the same instant.', 'The struggling service gets room to recover.'],
        ch: ['+ Exponential backoff', '+ Jitter'], m: { success: 92, payLoad: '1.3×', threads: '70 / 200' } },
      { s: 'Budget', c: 'technique', t: 'Retry wisely', sc: s7,
        b: ['Only retry errors that might succeed next time (timeouts, 503s), never bad requests. Cap retries to a small share of total calls, and retry at one layer, not every layer.'],
        m: { success: 94, payLoad: '1.1×', threads: '60 / 200' } },
      { s: 'Idempotency', c: 'technique', t: 'Safe to repeat', sc: s8,
        b: ['A timeout does not mean the charge failed; it may have succeeded with the reply lost. Retrying could charge the customer twice.', 'Send an <b>idempotency key</b> with each charge. Payments remembers keys it has seen and returns the original result instead of charging again.'],
        co: ['warn', 'Never retry an action with side effects unless it is idempotent.'],
        ch: ['+ Idempotency keys'], m: { success: 95, payLoad: '1.1×', threads: '60 / 200' } },
      { s: 'Breaker', c: 'solution', t: 'Circuit breakers', sc: s9,
        b: ['When most recent calls to Payments fail, a <b>circuit breaker</b> “opens”: for a while, calls fail instantly without being sent.', 'Orders stops wasting threads, Payments gets a rest, and after a pause a few trial calls check whether it has recovered.'],
        ch: ['+ Circuit breaker'], m: { success: '—', payLoad: '0×', threads: '10 / 200' } },
      { s: 'Fallbacks', c: 'technique', t: 'Fallbacks and bulkheads', sc: s10,
        b: ['When a call fails fast, do something useful: accept the order and charge later, or show cached data.', '<b>Bulkheads</b> give each dependency its own limited pool of threads, so one slow dependency cannot use them all.'],
        ch: ['+ Fallback', '+ Bulkheads'], m: { success: 90, payLoad: '0×', threads: '40 / 200' } },
      { s: 'Recap', c: 'recap', t: 'Timeouts and retries in short', sc: s11,
        b: ['<ul class="takeaways"><li>Every remote call needs a timeout.</li><li>Retry brief failures with backoff and jitter.</li><li>Retry only safe, temporary errors, at one layer.</li><li>Idempotency keys make retries safe.</li><li>Circuit breakers, fallbacks and bulkheads contain failure.</li></ul>'],
        co: ['next', 'Next: observability, knowing what your system is doing.'],
        m: { success: 99, payLoad: '1×', threads: '40 / 200' } }
    ]
  });
})();

// ---------- Observability ----------
(() => {
  const svcs = (o = {}) => ({
    gw: box(0, 6, { scale: .75, color: 'yellow', glyph: 'split', label: 'Gateway' }),
    ord: box(-5, 12, { scale: .7, color: 'blue', glyph: 'cart', label: 'Orders', ...(o.ord || {}) }),
    inv: box(5, 13, { scale: .7, color: 'teal', glyph: 'boxes', label: 'Inventory' }),
    pay: box(-4, 19, { scale: .7, color: 'pink', glyph: 'creditCard', label: 'Payments', ...(o.pay || {}) }),
    db: dbx(5, 20, { label: 'DB', scale: .7, labelBelow: true, ...(o.db || {}) })
  });
  const base = { ug: null, go: ln('gw', 'ord', { heads: 'both' }), gi: ln('gw', 'inv', { heads: 'both' }), op: ln('ord', 'pay', { heads: 'both' }), id: ln('inv', 'db', { heads: 'both' }), od: ln('ord', 'db', { heads: 'both' }) };
  const mk = (o = {}) => scene({ users: crowd(0, -3, 12, 'Users'), ...svcs(o), ...(o.extra || {}) }, { ...base, ug: ln('users', 'gw', { heads: 'both' }), ...(o.links || {}) },
    o.f || [fl('ug go op', { bounce: true, rate: .7, kind: o.slow ? 'slow' : 'req', hold: o.slow ? 1.5 : 0 }), fl('ug gi id', { bounce: true, rate: .7, delay: .4 })]);
  const tele = (extra) => ({ obs: box(13, 14, { color: 'violet', glyph: 'activity', label: 'Monitoring', w: 1.9, h: 1.4 }), ...extra });
  const tlinks = { t1: ln('ord', 'obs', { style: 'dashed' }), t2: ln('inv', 'obs', { style: 'dashed' }), t3: ln('pay', 'obs', { style: 'dashed' }) };
  const tflows = [fl('t1', { kind: 'telemetry', rate: 1 }), fl('t2', { kind: 'telemetry', rate: 1, delay: .3 }), fl('t3', { kind: 'telemetry', rate: 1, delay: .6 })];
  const withTele = (o, extra) => { const s = mk({ ...o, extra: tele(extra), links: tlinks }); s.flows = [...s.flows, ...tflows]; return s; };
  const s1 = mk({ slow: true, pay: { tags: [tg('?', 'gray', 'search')] }, extra: { n: note(-8, -4, '“checkout is broken!” — on social media', { tone: 'red', icon: 'message', z: 1 }) } });
  const s2 = withTele({ slow: true }, { p: panel(18, 10, 'Metrics', ['checkout p99: 4.2 s  ▲', 'errors: 3.1%  ▲', 'requests: 1,800/s', 'CPU: 40%', '# numbers over time, cheap to keep'], { dx: 40, dy: -50, icon: 'trendingUp' }) });
  const s3 = withTele({ slow: true }, { obs: box(13, 14, { color: 'violet', glyph: 'bell', label: 'Monitoring', w: 1.9, h: 1.4, tags: [tg('page on-call: errors > 1% for 5 min', 'red', 'siren')] }) });
  const s4 = withTele({ slow: true, pay: { tags: [tg('log: card API timeout', 'amber', 'fileText')] } }, { p: panel(18, 10, 'Structured log', ['{ "level": "error",', '  "msg": "card API timeout",', '  "order": 9182, "ms": 2004,', '  "trace": "7f3a…" }', '+ searchable by any field'], { dx: 40, dy: -50, icon: 'fileText' }) });
  const s5 = withTele({ slow: true, pay: { heat: .5, tags: [tg('3.9 s of 4.2 s', 'red', 'timer')] } }, { p: panel(18, 10, 'Trace 7f3a', ['gateway      ████████████ 4.2 s', ' orders      ███████████  4.1 s', '  payments   ██████████   3.9 s', '   card API  ██████████   3.8 s', '  inventory  █            0.1 s'], { dx: 40, dy: -50, icon: 'workflow' }) });
  const s6 = withTele({}, { p: panel(18, 10, 'Connecting signals', ['one trace id per request', 'passed in a header to every call', 'logged on every line', '+ alert → graph → trace → logs', '# sample traces: keep 1–10%'], { dx: 40, dy: -50, icon: 'hash' }) });
  const s7 = withTele({}, { p: panel(18, 10, 'Cost of detail', ['! a label per user id =', '  millions of separate series', '! logging every request: huge bills', '+ high detail in traces and logs', '+ low detail in metrics'], { dx: 40, dy: -50, icon: 'dollar' }) });
  const s8 = withTele({}, { p: panel(18, 10, 'SLO', ['99.9% of checkouts succeed', 'within 1 s, over 30 days', 'error budget: 0.1% ≈ 43 min', '+ budget left → ship faster', '! budget spent → fix reliability'], { dx: 40, dy: -50, icon: 'gauge' }) });
  const s9 = ext(s6, { e: { p: panel(18, 10, 'Observability', ['metrics: is something wrong?', 'alerts on user-facing symptoms', 'logs: what happened, in detail', 'traces: where the time went', 'link all three with a trace id', 'SLOs set the reliability goal'], { dx: 40, dy: -50, icon: 'activity' }) } });

  defineLesson('observability', {
    summary: 'Collect metrics, logs and traces so you notice problems before users do and can find the cause quickly.',
    minutes: 10, level: 'intermediate',
    metrics: ['detect', 'locate', 'signals'],
    legend: ['req', 'res', ['slow', 'slow request'], ['telemetry', 'telemetry']],
    goals: [['Why you need to see inside a system', 0], ['What metrics, logs and traces each show', 1], ['How to alert on what users feel', 2], ['How traces find slow services', 4], ['How SLOs and error budgets guide work', 7]],
    steps: [
      { s: 'Blind', c: 'problem', t: 'Hearing it from users', sc: s1,
        b: ['Checkouts have been slow for two hours. The team finds out from angry posts online, then spends an hour guessing which service is to blame.', 'Without visibility, every incident starts in the dark.'],
        m: { detect: '2 h', locate: '1 h+', signals: 'none' } },
      { s: 'Metrics', c: 'technique', t: 'Metrics', sc: s2,
        b: ['Every service reports <b>metrics</b>: numbers over time such as request rate, error rate, latency percentiles and resource use.', 'Dashboards show at a glance that checkout latency jumped at 14:05.'],
        co: ['tip', 'For services, start with rate, errors and duration of requests.'],
        ch: ['+ Metrics + dashboards'], m: { detect: '2 h', locate: '30 min', signals: 'metrics' } },
      { s: 'Alerts', c: 'technique', t: 'Alerts', sc: s3,
        b: ['Alerts watch metrics and page an engineer when something crosses a threshold, such as errors above 1% for five minutes.', 'Alert on symptoms users feel (errors, slowness), not on every CPU spike, or people learn to ignore pages.'],
        ch: ['+ Alerts on errors and latency'], m: { detect: '5 min', locate: '30 min', signals: 'metrics' } },
      { s: 'Logs', c: 'technique', t: 'Logs', sc: s4,
        b: ['<b>Logs</b> record individual events in detail. Written as structured fields rather than free text, they can be searched: “all errors for order 9182”.', 'Metrics say <i>that</i> something is wrong; logs help explain <i>what</i> happened.'],
        ch: ['+ Structured logs, searchable'], m: { detect: '5 min', locate: '20 min', signals: 'metrics, logs' } },
      { s: 'Traces', c: 'technique', t: 'Traces', sc: s5,
        b: ['A <b>trace</b> follows one request through every service it touches, timing each step. The trace shows 3.9 of the 4.2 seconds are spent in Payments, waiting for the card provider.', 'The cause is found in minutes.'],
        ch: ['+ Distributed tracing'], m: { detect: '5 min', locate: '3 min', signals: 'metrics, logs, traces' } },
      { s: 'Connect', c: 'insight', t: 'Connecting the three', sc: s6,
        b: ['Give each request a trace id at the edge and pass it along on every call. Put it on every log line.', 'Then an alert leads to a graph, a graph to example traces, and a trace to the exact log lines.'],
        co: ['tip', 'Keep a sample of traces, plus all slow and failed ones, to control cost.'],
        m: { detect: '5 min', locate: '3 min', signals: 'metrics, logs, traces' } },
      { s: 'Cost', c: 'tradeoff', t: 'Detail costs money', sc: s7,
        b: ['Observability data can cost as much as the system itself. Adding a user id as a metric label creates millions of separate series; logging every request at full detail creates huge bills.', 'Keep metrics coarse and put fine detail in logs and traces.'],
        m: { detect: '5 min', locate: '3 min', signals: 'metrics, logs, traces' } },
      { s: 'SLOs', c: 'technique', t: 'Service level objectives', sc: s8,
        b: ['An <b>SLO</b> sets a reliability target, for example 99.9% of checkouts succeeding within one second over 30 days.', 'The remaining 0.1% is an <b>error budget</b>. While budget remains, ship features; when it is spent, prioritise reliability.'],
        co: ['insight', 'An SLO turns “is it reliable enough?” from an argument into a number.'],
        ch: ['+ SLO: 99.9% within 1 s'], m: { detect: '5 min', locate: '3 min', signals: 'metrics, logs, traces' } },
      { s: 'Recap', c: 'recap', t: 'Observability in short', sc: s9,
        b: ['<ul class="takeaways"><li>Metrics show that something is wrong.</li><li>Alert on symptoms users feel.</li><li>Logs show what happened in detail.</li><li>Traces show where time went across services.</li><li>Link them with a trace id; set SLOs.</li></ul>'],
        co: ['next', 'Next chapter: architecture, from one big application to many services.'],
        m: { detect: '5 min', locate: '3 min', signals: 'metrics, logs, traces' } }
    ]
  });
})();
