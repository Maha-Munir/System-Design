// ==========================================
// CHAPTER 3 — DATA & STORAGE (part 2)
// ==========================================

// ---------- Unique IDs at Scale ----------
(() => {
  const P = (title, lines, o = {}) => panel(8, 10, title, lines, { dx: 40, dy: -60, icon: 'hash', ...o });
  const apps = (n = 2, o = {}) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['a' + i, box(i * 5 - (n - 1) * 2.5, 0, { color: 'blue', label: 'App ' + (i + 1), scale: .75, ...(o.each ? o.each(i) : {}) })]));
  const s1 = scene({ ...apps(1), db: dbx(0, 10, { label: 'orders', tags: [tg('next id: 1,000,042', 'violet', 'hash')] }) },
    { l: ln('a0', 'db', { heads: 'both', label: 'INSERT → id' }) }, [fl('l', { kind: 'write', bounce: true, rate: 1 })]);
  const two = (o) => scene({ ...apps(2), d0: dbx(-3, 11, { label: 'Shard 1', scale: .8, labelBelow: true, tags: [tg(o.t0, o.tone || 'violet', 'hash')] }), d1: dbx(3, 12, { label: 'Shard 2', scale: .8, labelBelow: true, tags: [tg(o.t1, o.tone || 'violet', 'hash')] }), ...(o.extra || {}) },
    { l0: ln('a0', 'd0', { heads: 'both' }), l1: ln('a1', 'd1', { heads: 'both' }), ...(o.links || {}) }, o.f || [fl('l0', { kind: 'write', bounce: true, rate: .8 }), fl('l1', { kind: 'write', bounce: true, rate: .8 })]);
  const s2 = two({ t0: 'order 5001', t1: 'order 5001', tone: 'red', extra: { x: note(0, 6, 'same id twice!', { tone: 'red', icon: 'alert', z: 2 }) } });
  const ticket = (o = {}) => scene({ ...apps(2), t: box(-6, 7, { color: 'yellow', glyph: 'ticket', label: 'Ticket server', w: 1.7, h: 1.4, ...(o.t || {}) }), d0: dbx(-1, 14, { label: 'Shard 1', scale: .75, labelBelow: true }), d1: dbx(5, 15, { label: 'Shard 2', scale: .75, labelBelow: true }) },
    { t0: ln('a0', 't', { heads: 'both' }), t1: ln('a1', 't', { heads: 'both' }), l0: ln('a0', 'd0'), l1: ln('a1', 'd1') }, o.f);
  const s3 = ticket({ t: { cpu: .8, tags: [tg('one id per call', 'amber', 'hash')] }, f: [fl('t0', { bounce: true, rate: 1.2 }), fl('t1', { bounce: true, rate: 1.2 }), fl('l0', { kind: 'write', rate: 1.2, delay: .6 }), fl('l1', { kind: 'write', rate: 1.2, delay: .6 })] });
  const s4 = ticket({ t: { cpu: .05, tags: [tg('hands out blocks of 1,000', 'green', 'layers')] }, f: [fl('t0', { bounce: true, rate: .15 }), fl('t1', { bounce: true, rate: .15, delay: 2 }), fl('l0', { kind: 'write', rate: 1.2 }), fl('l1', { kind: 'write', rate: 1.2 })] });
  const s4b = (() => { s4.entities.a0.tags = [tg('ids 3000–3999', 'violet', 'hash')]; s4.entities.a1.tags = [tg('ids 4000–4999', 'violet', 'hash')]; return s4; })();
  const s5 = two({ t0: '3f2b9c0e-…', t1: 'a81d44f7-…', tone: 'green', extra: { p: P('UUID v4', ['122 random bits', 'make ids anywhere, no coordination', '# duplicates: practically impossible'], { icon: 'hash' }) } });
  const s6 = scene({ ...apps(1), db: dbx(0, 11, { label: 'orders', heat: .6, tags: [tg('index pages split everywhere', 'red', 'alert')] }), p: P('Random ids in a B-tree', ['each insert lands on a random page', '! hot pages do not stay in memory', '! pages split all over the index', '# sequential ids append at the end'], { icon: 'alert' }) },
    { l: ln('a0', 'db', { heads: 'both' }) }, [fl('l', { kind: 'write', rate: 2, speed: .7 })]);
  const s7 = two({ t0: '0190a3…-7…', t1: '0190a3…-7…', tone: 'green', extra: { p: P('Time first (UUID v7)', ['48 bits: milliseconds since 1970', '74 bits: random', '+ new ids sort after older ones', '+ still made anywhere'], { icon: 'clock' }) } });
  const s8 = two({ t0: '1795…042', t1: '1795…107', tone: 'green', extra: { p: P('Snowflake: 64 bits', ['41 bits  timestamp (ms)', '10 bits  machine id', '12 bits  counter within the ms', '= 4,096 ids / ms per machine'], { icon: 'hash' }) } });
  const s9 = scene({ ...apps(1, { each: () => ({ tags: [tg('clock jumped back 2 s', 'red', 'clock')] }) }), db: dbx(0, 11, { label: 'orders' }), p: P('Clocks move', ['NTP can step a clock backwards', '! ids from the “past” may repeat', '+ refuse to issue until time catches up', '+ or keep the last timestamp and count on'], { icon: 'clock' }) },
    { l: ln('a0', 'db', { heads: 'both' }) }, [fl('l', { kind: 'write', rate: .8 }), fl('l', { kind: 'fail', rate: .3 })]);
  const s10 = scene({ u: laptop(0, 0, 'Anyone'), p: P('What ids reveal', ['/orders/1000042 → /orders/1000043', '! guess other people’s orders', '! count your sales per day', '+ expose an opaque public id instead'], { icon: 'eye' }) });
  const s11 = scene({ p: panel(0, 0, 'Choosing an id', ['single database   → auto-increment', 'no coordination   → UUID v7', 'compact + sorted  → Snowflake-style', 'public URLs       → random / opaque', '# never let callers guess ids'], { dx: -150, dy: -70, icon: 'signpost' }) });
  const s12 = ext(s8, { e: { p: P('Unique ids', ['one counter does not shard', 'blocks reduce coordination', 'UUIDs need none but are random', 'time-first ids sort well', 'watch clocks and leaks'], { icon: 'listOrdered' }) } });

  defineLesson('unique-ids', {
    summary: 'Give every record an id that never repeats, even when many machines create records at the same time.',
    minutes: 13, level: 'intermediate',
    metrics: ['collide', 'idSize', 'sortable', 'idDep'],
    legend: [['write', 'insert'], ['req', 'id request'], 'res', 'fail'],
    goals: [['Why per-shard counters collide', 1], ['How handing out id blocks reduces coordination', 3], ['Why fully random ids hurt indexes', 5], ['How time-first ids like Snowflake work', 7], ['What can go wrong with clocks and public ids', 9]],
    steps: [
      { s: 'One counter', c: 'setup', t: 'The database counts for you', sc: s1,
        b: ['With one database, ids are easy: each insert takes the next number from an auto-increment counter.', 'They are small, unique and sorted by creation time.'],
        m: { collide: 'no', idSize: '64 bits', sortable: 'yes', idDep: 'one database' } },
      { s: 'Shards collide', c: 'problem', t: 'Two shards, two counters', sc: s2,
        b: ['After sharding, each shard runs its own counter. Both shards hand out order 5001.', 'Any system that mixes data from both, such as reports or caches, now has two different orders with the same id.'],
        ch: ['+ Second shard with its own counter'], m: { collide: 'yes', idSize: '64 bits', sortable: 'yes', idDep: 'each shard' } },
      { s: 'Ticket server', c: 'technique', t: 'A central ticket server', sc: s3,
        b: ['One option: a single service whose only job is to hand out the next number. Every insert asks it first.', 'Ids are unique and ordered again, but every insert now depends on one extra service and one extra round trip.'],
        co: ['warn', 'A ticket server is a new single point of failure on the write path.'],
        ch: ['+ Ticket server'], m: { collide: 'no', idSize: '64 bits', sortable: 'yes', idDep: 'ticket server · every insert' } },
      { s: 'Blocks', c: 'solution', t: 'Hand out blocks of ids', sc: s4b,
        b: ['Instead of one id per call, give each app server a block of 1,000. It uses them locally and asks for a new block only when it runs out.', 'The ticket server is now called rarely, and a short outage goes unnoticed.'],
        co: ['tip', 'Ids are only roughly in time order now, since two servers use different blocks at the same moment.'],
        ch: ['~ Blocks of 1,000 ids'], m: { collide: 'no', idSize: '64 bits', sortable: 'roughly', idDep: 'ticket server · rarely' } },
      { s: 'UUIDs', c: 'technique', t: 'Random UUIDs', sc: s5,
        b: ['A <b>UUID v4</b> is 128 bits, mostly random. Any machine can create one with no coordination at all, and the chance of a duplicate is negligible.', 'The price: ids are twice as large and carry no order.'],
        ch: ['+ 128-bit random ids'], m: { collide: 'no', idSize: '128 bits', sortable: 'no', idDep: 'nothing' } },
      { s: 'Random hurts', c: 'problem', t: 'Random ids hurt indexes', sc: s6,
        b: ['Primary keys are usually stored in a B-tree. Sequential ids always append at the right-hand edge, which stays in memory.', 'Random ids land on random pages all over the index, causing splits and cache misses that slow inserts down as the table grows.'],
        m: { collide: 'no', idSize: '128 bits', sortable: 'no', idDep: 'nothing' } },
      { s: 'Time first', c: 'solution', t: 'Put time first', sc: s7,
        b: ['<b>UUID v7</b> starts with a millisecond timestamp and fills the rest with random bits. Ids created later sort after earlier ones.', 'Inserts append near the end of the index again, and no coordination is needed.'],
        ch: ['~ UUID v4 → v7'], m: { collide: 'no', idSize: '128 bits', sortable: 'yes', idDep: 'a clock' } },
      { s: 'Snowflake', c: 'technique', t: 'Snowflake ids', sc: s8,
        b: ['A <b>Snowflake</b>-style id packs a timestamp, a machine number and a per-millisecond counter into 64 bits.', 'It is compact, sortable and unique as long as each machine has its own number.'],
        co: ['tip', 'Machine numbers must be assigned carefully, for example from a coordination service at start-up.'],
        ch: ['+ 64-bit time + machine + counter'], m: { collide: 'no', idSize: '64 bits', sortable: 'yes', idDep: 'machine id + clock' } },
      { s: 'Clock', c: 'problem', t: 'When the clock goes backwards', sc: s9,
        b: ['Time-based ids trust the clock. If time sync moves a machine’s clock back two seconds, it may reissue timestamps it already used.', 'Generators must detect this and wait, or keep counting from the last timestamp they saw.'],
        m: { collide: 'possible', idSize: '64 bits', sortable: 'yes', idDep: 'machine id + clock' } },
      { s: 'Leaks', c: 'tradeoff', t: 'What your ids give away', sc: s10,
        b: ['Sequential ids in URLs let anyone guess neighbouring records and estimate how many orders you take each day.', 'Timestamped ids reveal when something was created.'],
        co: ['tip', 'Use an internal id for the database and a separate random id in public URLs, and always check permissions.'],
        m: { collide: 'no', idSize: '64 bits', sortable: 'yes', idDep: 'machine id + clock' } },
      { s: 'Choosing', c: 'tradeoff', t: 'Which id to use', sc: s11,
        b: ['Use the database’s counter while you have one database. Reach for UUID v7 when ids must be made anywhere, and Snowflake-style ids when 64 bits matter.', 'Keep public ids opaque.'],
        m: { collide: 'no', idSize: '64 bits', sortable: 'yes', idDep: 'machine id + clock' } },
      { s: 'Recap', c: 'recap', t: 'Unique ids in short', sc: s12,
        b: ['<ul class="takeaways"><li>Per-shard counters collide.</li><li>Ticket servers coordinate; blocks make them cheap.</li><li>Random UUIDs need no coordination but scatter index writes.</li><li>Time-first ids (UUID v7, Snowflake) are unique and sortable.</li><li>Guard against clock jumps and guessable public ids.</li></ul>'],
        co: ['next', 'Next: what happens to consistency when the network between copies breaks.'],
        m: { collide: 'no', idSize: '64 bits', sortable: 'yes', idDep: 'machine id + clock' } }
    ]
  });
})();

// ---------- CAP & Consistency ----------
(() => {
  const mk = (o = {}) => scene({
    eu: zone(-5, -4, 5, 7, 'Europe', 'blue'), us: zone(-5, 13, 5, 24, 'America', 'violet'),
    ana: laptop(-1, 0, 'Ana'), ben: laptop(-1, 19, 'Ben'),
    d1: dbx(2.5, 3.5, { label: 'Copy EU', scale: .8, labelBelow: true, ...(o.d1 || {}) }),
    d2: dbx(2.5, 15.5, { label: 'Copy US', scale: .8, labelBelow: true, ...(o.d2 || {}) }),
    ...(o.extra || {})
  }, {
    a1: ln('ana', 'd1', { heads: 'both' }), b2: ln('ben', 'd2', { heads: 'both' }),
    rep: ln('d1', 'd2', { heads: 'both', style: o.cut ? 'off' : 'dashed', tone: o.cut ? 'red' : undefined, label: o.cut ? 'link down' : 'replication', labelTone: o.cut ? 'red' : undefined }),
    ...(o.links || {})
  }, o.f);
  const seat = (t, tone) => [tg(t, tone || 'violet', 'ticket')];
  const s1 = mk({ d1: { tags: seat('1 seat left') }, d2: { tags: seat('1 seat left') }, f: [fl('a1', { bounce: true, rate: .6 }), fl('b2', { bounce: true, rate: .6 }), fl('rep', { kind: 'write', bounce: true, rate: .4 })] });
  const s2 = mk({ cut: true, d1: { tags: seat('1 seat left') }, d2: { tags: seat('1 seat left') }, extra: { q: note(5, 10, 'sell the seat or not?', { tone: 'amber', icon: 'alert', z: 2 }) }, f: [fl('a1', { bounce: true, rate: .6, kind: 'mine' }), fl('b2', { bounce: true, rate: .6 })] });
  const s3 = mk({ cut: true, d1: { tags: seat('1 seat left') }, d2: { tags: [tg('read-only until healed', 'red', 'lock')] }, f: [fl('a1', { bounce: true, rate: .6, kind: 'write' }), fl('b2', { kind: 'fail', rate: .6 })] });
  const s4 = mk({ cut: true, d1: { tags: seat('sold to Ana', 'amber') }, d2: { tags: seat('sold to Ben', 'amber') }, f: [fl('a1', { bounce: true, rate: .6, kind: 'write' }), fl('b2', { bounce: true, rate: .6, kind: 'write' })] });
  const s5 = mk({ d1: { tags: seat('Ana keeps the seat', 'green') }, d2: { tags: [tg('Ben refunded', 'amber', 'undo')] }, f: [fl('rep', { kind: 'write', bounce: true, rate: .8 })] });
  const s6 = mk({ d1: { tags: [tg('edit at 10:00:01.200', 'violet', 'clock')] }, d2: { tags: [tg('edit at 10:00:01.150', 'violet', 'clock')] }, extra: { w: note(5, 10, 'last write wins? clocks disagree', { tone: 'red', icon: 'clock', z: 2 }) }, f: [fl('a1', { kind: 'write', rate: .6 }), fl('b2', { kind: 'write', rate: .6 }), fl('rep', { kind: 'write', bounce: true, rate: .5 })] });
  const s7 = scene({ p: panel(0, 0, 'CAP', ['Consistency: every read sees the latest write', 'Availability: every request gets an answer', 'Partition tolerance: survive a broken link', '# partitions happen, so the real choice is', '# C or A while the link is down'], { dx: -190, dy: -70, icon: 'scale' }) });
  const q = (i, x, y, o = {}) => dbx(x, y, { label: 'Node ' + i, scale: .7, labelBelow: true, ...o });
  const s8 = scene({ app: box(0, 0, { color: 'blue', label: 'Client', scale: .8 }), n1: q(1, -4, 10, { tags: [tg('v2', 'green')] }), n2: q(2, 0, 11, { tags: [tg('v2', 'green')] }), n3: q(3, 4, 12, { tags: [tg('v1 (slow)', 'amber')] }),
    p: panel(8, 6, 'Quorums: N=3, W=2, R=2', ['write waits for 2 of 3 nodes', 'read asks 2 of 3 nodes', '+ W + R > N: every read overlaps', '  at least one node with the latest'], { dx: 40, dy: -60, icon: 'users' }) },
    { w1: ln('app', 'n1', { heads: 'both' }), w2: ln('app', 'n2', { heads: 'both' }), w3: ln('app', 'n3', { heads: 'both', style: 'dashed' }) },
    [fl('w1', { kind: 'heavy', bounce: true, rate: .6 }), fl('w2', { kind: 'heavy', bounce: true, rate: .6 }), fl('w3', { kind: 'write', rate: .3, speed: .4 })]);
  const s9 = mk({ cut: true, d1: { tags: [tg('payments: wait for both', 'violet', 'lock')] }, d2: { tags: [tg('likes: accept locally', 'green', 'heartPulse')] }, f: [fl('a1', { bounce: true, rate: .5, kind: 'write', hold: 1 }), fl('b2', { bounce: true, rate: 1.2 })] });
  const s10 = scene({ p: panel(0, 0, 'Consistency models', ['strong        reads see the latest write', 'read-your-writes  you see your own edits', 'monotonic     never go back in time', 'eventual      copies agree… eventually', '# stronger = more waiting'], { dx: -170, dy: -70, icon: 'layers' }) });
  const s11 = ext(s1, { e: { p: panel(9, 10, 'CAP in practice', ['the network will split sometimes', 'then: refuse (C) or diverge (A)', 'choose per operation', 'quorums tune the trade-off'], { dx: 30, dy: -40, icon: 'scale' }) } });

  defineLesson('cap', {
    summary: 'When copies of data in different places cannot talk to each other, you must choose between correct answers and any answer.',
    minutes: 12, level: 'intermediate',
    metrics: ['consistent', 'available', 'errors', 'conflicts'],
    legend: ['req', 'res', 'write', ['heavy', 'quorum write'], 'fail'],
    goals: [['What a network partition forces you to decide', 1], ['What choosing availability costs', 3], ['How conflicting writes are repaired', 4], ['How quorums tune consistency', 7], ['Why the choice can differ per operation', 8]],
    steps: [
      { s: 'Two regions', c: 'setup', t: 'Copies in two regions', sc: s1,
        b: ['A ticketing site keeps a copy of its data in Europe and in America so both audiences get fast answers. Changes replicate between them.', 'There is one seat left, and both copies agree.'],
        m: { consistent: 'yes', available: 'yes', errors: 0, conflicts: 0 } },
      { s: 'Partition', c: 'problem', t: 'The link breaks', sc: s2,
        b: ['The network between regions fails: a <b>partition</b>. Both regions still work and still have users, but cannot see each other’s changes.', 'Ana in Europe and Ben in America both try to buy the last seat.'],
        co: ['insight', 'Each copy must now decide alone, without knowing what the other is doing.'],
        ch: ['− Link between regions'], m: { consistent: '?', available: '?', errors: 0, conflicts: 0 } },
      { s: 'Choose C', c: 'solution', t: 'Choose consistency', sc: s3,
        b: ['One option: only the region that owns the seat may sell it. Europe sells to Ana; America refuses Ben’s purchase until the link is back.', 'No seat is ever sold twice, but Ben gets an error.'],
        co: ['tip', 'Choose consistency where a wrong answer is worse than no answer: money, stock, bookings.'],
        ch: ['~ America refuses writes'], m: { consistent: 'yes', available: 'partly', errors: 50, conflicts: 0 } },
      { s: 'Choose A', c: 'solution', t: 'Choose availability', sc: s4,
        b: ['The other option: both regions keep accepting purchases. Ana and Ben both get a confirmation.', 'Nobody saw an error, but the same seat has now been sold twice.'],
        co: ['warn', 'Availability during a partition means the copies diverge and the conflict must be fixed later.'],
        ch: ['~ Both regions accept writes'], m: { consistent: 'no', available: 'yes', errors: 0, conflicts: 1 } },
      { s: 'Heal', c: 'solution', t: 'Healing after the split', sc: s5,
        b: ['When the link returns, the copies exchange changes and find the conflict. A rule decides: earliest purchase wins, Ben is refunded and offered another seat.', 'The system is consistent again, eventually.'],
        co: ['tip', 'Conflict rules are business decisions. Write them down before you need them.'],
        ch: ['+ Link restored', '~ Ben refunded'], m: { consistent: 'yes', available: 'yes', errors: 0, conflicts: 0 } },
      { s: 'Clocks', c: 'problem', t: 'Which write was last?', sc: s6,
        b: ['“Last write wins” sounds simple, but each region uses its own clock. Clocks drift by milliseconds or more, so the “later” write may actually have happened first.', 'Silently dropping one user’s edit is a real risk.'],
        co: ['tip', 'Version numbers or vector clocks track causality without trusting wall clocks.'],
        m: { consistent: 'no', available: 'yes', errors: 0, conflicts: 1 } },
      { s: 'CAP', c: 'insight', t: 'The CAP theorem', sc: s7,
        b: ['CAP says that during a partition a distributed system can be consistent or available, not both. Partitions are not optional in real networks.', 'So the practical question is: when the network splits, do we refuse requests or accept divergence?'],
        m: { consistent: '?', available: '?', errors: 0, conflicts: 0 } },
      { s: 'Quorums', c: 'technique', t: 'Quorums', sc: s8,
        b: ['With three copies, a write can wait for 2 of 3 to confirm, and a read can ask 2 of 3. Any read group overlaps any write group in at least one node.', 'If W + R is greater than N, reads see the latest write while one node is slow or down.'],
        co: ['tip', 'Lower W or R for speed and availability; raise them for consistency.'],
        ch: ['+ 3 copies', '+ W = 2, R = 2'], m: { consistent: 'yes', available: 'yes', errors: 0, conflicts: 0 } },
      { s: 'Per operation', c: 'technique', t: 'Choose per operation', sc: s9,
        b: ['One app can make different choices for different data. Payments wait for agreement; likes and view counts accept local writes and merge later.', 'Use strong consistency only where it matters.'],
        m: { consistent: 'per op', available: 'per op', errors: 0, conflicts: 0 } },
      { s: 'Models', c: 'insight', t: 'Shades of consistency', sc: s10,
        b: ['Between strong and eventual there are useful middle grounds: always seeing your own writes, or never seeing data go backwards in time.', 'Each is cheaper than full consistency and often enough.'],
        m: { consistent: 'per op', available: 'yes', errors: 0, conflicts: 0 } },
      { s: 'Recap', c: 'recap', t: 'CAP in short', sc: s11,
        b: ['<ul class="takeaways"><li>Partitions happen; then you choose consistency or availability.</li><li>Consistency means some requests fail.</li><li>Availability means copies diverge and conflicts need rules.</li><li>Clocks are unreliable referees.</li><li>Quorums and per-operation choices tune the balance.</li></ul>'],
        co: ['next', 'Next: how a group of machines agrees on one leader.'],
        m: { consistent: 'yes', available: 'yes', errors: 0, conflicts: 0 } }
    ]
  });
})();

// ---------- Consensus & Leader Election ----------
(() => {
  const N = (i, x, y, o = {}) => box(x, y, { scale: .7, color: o.leader ? 'yellow' : 'blue', glyph: o.leader ? 'flag' : 'server', label: 'Node ' + 'ABCDE'[i], ...o });
  const mk = (o = {}) => scene({
    app: box(0, -2, { color: 'gray', glyph: 'users', label: 'Clients', scale: .7 }),
    n0: N(0, -5, 8, o.n0), n1: N(1, 0, 10, o.n1), n2: N(2, 5, 12, o.n2),
    ...(o.extra || {})
  }, {
    c0: ln('app', 'n0', { style: o.c0 || 'solid' }), c1: ln('app', 'n1', { style: o.c1 || 'off' }), c2: ln('app', 'n2', { style: o.c2 || 'off' }),
    p01: ln('n0', 'n1', { heads: 'both', style: o.p01 || 'dashed', tone: o.p01 === 'off' ? 'red' : undefined }),
    p12: ln('n1', 'n2', { heads: 'both', style: o.p12 || 'dashed', tone: o.p12 === 'off' ? 'red' : undefined }),
    p02: ln('n0', 'n2', { heads: 'both', style: o.p02 || 'dashed', via: [[-2, 15]], tone: o.p02 === 'off' ? 'red' : undefined }),
    ...(o.links || {})
  }, o.f);
  const hb = (from = 'n0') => from === 'n0' ? [fl('p01', { kind: 'ping', back: 'ping', rate: .5 }), fl('p02', { kind: 'ping', back: 'ping', rate: .5 })] : [fl('p01', { kind: 'ping', back: 'ping', rate: .5, reverse: true }), fl('p12', { kind: 'ping', back: 'ping', rate: .5 })];
  const term = t => [tg('term ' + t, 'violet', 'hash')];
  const s1 = mk({ n0: { leader: true, tags: [tg('leader', 'amber', 'flag')] }, f: [fl('c0', { kind: 'write', rate: 1 }), ...hb()] });
  const s2 = mk({ n0: { leader: true, tags: [tg('leader', 'amber', 'flag')] }, n2: { leader: true, tags: [tg('also leader!', 'red', 'flag')] }, p01: 'off', p02: 'off', c2: 'solid', f: [fl('c0', { kind: 'write', rate: 1 }), fl('c2', { kind: 'write', rate: 1 })] });
  const s3 = mk({ n0: { leader: true, tags: [tg('leader · 2 of 3 votes', 'green', 'flag'), ...term(2)] }, f: [fl('c0', { kind: 'write', rate: 1 }), ...hb()] });
  const s4 = mk({ n0: { dead: true }, n1: { tags: [tg('candidate: vote for me', 'violet', 'flag'), ...term(3)] }, c0: 'off', p01: 'off', p02: 'off', f: [fl('p12', { kind: 'msg', bounce: true, back: 'res', rate: .8 })] });
  const s5 = mk({ n0: { tags: [tg('follower', 'gray')] }, n1: { leader: true, tags: [tg('leader', 'amber', 'flag'), ...term(3)] }, c0: 'off', c1: 'solid', f: [fl('c1', { kind: 'write', rate: .8 }), fl('p01', { kind: 'write', rate: .8, delay: .5, reverse: true }), fl('p12', { kind: 'write', rate: .8, delay: .5 })], extra: { n: note(0, 18, 'committed once 2 of 3 have it', { tone: 'green', icon: 'check', z: 1 }) } });
  const s6 = mk({ n0: { tags: [tg('back · catches up', 'green', 'refresh')] }, n1: { leader: true, tags: [tg('leader', 'amber', 'flag'), ...term(3)] }, c0: 'off', c1: 'solid', f: [fl('c1', { kind: 'write', rate: .8 }), fl('p01', { kind: 'write', rate: 1.5, reverse: true }), ...hb('n1')] });
  const five = scene({
    n0: N(0, -8, 6), n1: N(1, -4, 9, { leader: true, tags: [tg('leader', 'amber', 'flag')] }), n2: N(2, 0, 12), n3: N(3, 4, 15, { dead: true }), n4: N(4, 8, 18, { dead: true }),
    z1: zone(-10, 3, -2, 11, 'zone 1', 'blue'), z2: zone(-2, 10, 2, 14, 'zone 2', 'green'), z3: zone(2, 13, 10, 21, 'zone 3', 'violet')
  }, {}, []);
  five.entities.p = panel(10, 6, 'How many nodes?', ['3 nodes → majority 2 → lose 1', '5 nodes → majority 3 → lose 2', '! 4 nodes still only lose 1', '# use odd numbers, spread over zones'], { dx: 40, dy: -60, icon: 'users' });
  const s8 = mk({ n0: { leader: true, color: 'gray', tags: [tg('paused 30 s · thinks it leads', 'red', 'hourglass'), ...term(2)] }, n1: { leader: true, tags: [tg('leader', 'amber', 'flag'), ...term(3)] }, c1: 'solid', extra: { st: dbx(-2, 22, { label: 'Storage', scale: .8, labelBelow: true }) },
    links: { w0: ln('n0', 'st', { via: [[-6, 18]] }), w1: ln('n1', 'st') }, f: [fl('w0', { kind: 'poison', rate: .6 }), fl('w1', { kind: 'write', rate: .8 })] });
  const s9 = mk({ n0: { color: 'gray', tags: [tg('token 2 → rejected', 'red', 'ban')] }, n1: { leader: true, tags: [tg('leader · token 3', 'amber', 'flag')] }, c1: 'solid', extra: { st: dbx(-2, 22, { label: 'Storage', scale: .8, labelBelow: true, tags: [tg('highest token seen: 3', 'green', 'shield')] }) },
    links: { w0: ln('n0', 'st', { via: [[-6, 18]] }), w1: ln('n1', 'st') }, f: [fl('w0', { kind: 'poison', rate: .6, fail: true }), fl('w1', { kind: 'write', rate: .8 })] });
  const s10 = mk({ n0: { leader: true, tags: [tg('leader', 'amber', 'flag')] }, extra: { p: panel(9, 10, 'The price', ['every write waits for a majority', '+ a round trip between nodes', '! no majority → no writes at all', '# keep consensus for small, vital state'], { dx: 40, dy: -40, icon: 'scale' }) }, f: [fl('c0', { kind: 'write', rate: .6 }), fl('p01', { kind: 'write', bounce: true, rate: .6 }), fl('p02', { kind: 'write', bounce: true, rate: .6 })] });
  const s11 = scene({ etcd: box(0, 6, { color: 'yellow', glyph: 'flag', label: 'Coordination', sub: 'etcd · ZooKeeper', w: 2.2, h: 1.8 }),
    k: box(-7, 0, { scale: .6, color: 'blue', glyph: 'boxes', label: 'Kubernetes' }), d: box(-2, -3, { scale: .6, color: 'violet', glyph: 'database', label: 'DB primary' }), s: box(4, -2, { scale: .6, color: 'green', glyph: 'clock', label: 'Scheduler' }) },
    { a: ln('k', 'etcd', { heads: 'both' }), b: ln('d', 'etcd', { heads: 'both', label: 'who is primary?' }), c: ln('s', 'etcd', { heads: 'both', label: 'lock' }) },
    [fl('a', { bounce: true, rate: .6 }), fl('b', { bounce: true, rate: .4 }), fl('c', { bounce: true, rate: .4, kind: 'ping', back: 'ping' })]);
  const s12 = ext(s5, { e: { p: panel(9, 10, 'Consensus', ['one leader per term', 'majority votes, majority commits', 'odd node counts, across zones', 'fencing tokens stop zombies', 'use a proven library or service'], { dx: 40, dy: -40, icon: 'flag' }) } });

  defineLesson('consensus', {
    summary: 'Get a group of machines to agree on one leader and one order of changes, even when some of them fail.',
    minutes: 14, level: 'advanced',
    metrics: ['leaders', 'term', 'writes', 'canLose'],
    legend: [['write', 'write / log entry'], ['msg', 'vote request'], ['ping', 'heartbeat'], ['poison', 'stale leader’s write'], 'fail'],
    goals: [['How split brain creates two leaders', 1], ['Why a majority prevents it', 2], ['How a new leader is elected', 3], ['When a write counts as committed', 4], ['How many failures a cluster survives', 6], ['How fencing stops a paused old leader', 8]],
    steps: [
      { s: 'One leader', c: 'setup', t: 'One leader decides the order', sc: s1,
        b: ['Three nodes keep copies of the same data. One is the <b>leader</b>: it accepts writes and tells the others the order to apply them in.', 'It sends regular heartbeats so followers know it is alive.'],
        m: { leaders: 1, term: '—', writes: 'ok', canLose: '?' } },
      { s: 'Split brain', c: 'problem', t: 'Split brain', sc: s2,
        b: ['The network splits Node A off. Node C stops hearing heartbeats, assumes A is dead and declares itself leader. But A is fine and still accepting writes.', 'Two leaders now accept conflicting writes: <b>split brain</b>.'],
        co: ['warn', 'Timeouts cannot tell “dead” from “slow” or “cut off”. Any scheme relying on them alone can produce two leaders.'],
        ch: ['− Link to Node A', '+ Second leader'], m: { leaders: 2, term: '—', writes: 'diverging', canLose: '?' } },
      { s: 'Majority', c: 'solution', t: 'Require a majority', sc: s3,
        b: ['Rule: to become leader, a node needs votes from a <b>majority</b>, here 2 of 3. Each node votes once per numbered election, called a <b>term</b>.', 'Two majorities of the same group always overlap, so two leaders can never win the same term.'],
        co: ['insight', 'Majorities are the core trick of Raft and Paxos.'],
        ch: ['+ Votes and terms'], m: { leaders: 1, term: 2, writes: 'ok', canLose: '1 of 3' } },
      { s: 'Election', c: 'technique', t: 'Electing a new leader', sc: s4,
        b: ['Leader A crashes. Node B’s heartbeat timer runs out first, so it starts term 3 and asks the others for votes.', 'C has not voted in term 3, so it agrees. With its own vote, B has 2 of 3.'],
        co: ['tip', 'Random timeouts make it unlikely that two nodes start elections at the same moment.'],
        ch: ['− Node A down', '+ Election for term 3'], m: { leaders: 0, term: 3, writes: 'paused', canLose: '1 of 3' } },
      { s: 'Commit', c: 'technique', t: 'When is a write safe?', sc: s5,
        b: ['B now leads. A write is appended to its log and sent to followers. Once a majority, B and C, have it, the write is <b>committed</b> and B confirms to the client.', 'Any future leader must have every committed entry, because winning needs votes from that same majority.'],
        ch: ['~ Node B is leader'], m: { leaders: 1, term: 3, writes: 'ok', canLose: '1 of 3' } },
      { s: 'Heal', c: 'solution', t: 'The old leader returns', sc: s6,
        b: ['A restarts and sees heartbeats from term 3. A higher term always wins, so A becomes a follower and copies the entries it missed.', 'The group is back to three healthy nodes.'],
        ch: ['+ Node A back as follower'], m: { leaders: 1, term: 3, writes: 'ok', canLose: '1 of 3' } },
      { s: 'How many', c: 'insight', t: 'How many nodes?', sc: five,
        b: ['A cluster works while a majority is alive. Three nodes survive one failure; five survive two.', 'Four nodes need three for a majority, so they still only survive one: even numbers add cost without safety.'],
        co: ['tip', 'Put nodes in different zones so one outage cannot take out a majority.'],
        m: { leaders: 1, term: 3, writes: 'ok', canLose: '2 of 5' } },
      { s: 'Zombie', c: 'problem', t: 'A paused leader wakes up', sc: s8,
        b: ['Old leader A was not dead, just frozen by a 30-second garbage-collection pause. Meanwhile B was elected in term 3.', 'A wakes up, still believes it leads, and sends a write straight to shared storage.'],
        co: ['warn', 'A node can never be sure it is still leader at the moment its write lands.'],
        m: { leaders: '1 + a zombie', term: 3, writes: 'diverging', canLose: '1 of 3' } },
      { s: 'Fencing', c: 'solution', t: 'Fencing tokens', sc: s9,
        b: ['Each leader gets a <b>fencing token</b>: its term number. Storage remembers the highest token it has seen and rejects anything lower.', 'A’s write carries token 2, storage has already seen 3, so it is refused.'],
        ch: ['+ Fencing token on every write'], m: { leaders: 1, term: 3, writes: 'ok', canLose: '1 of 3' } },
      { s: 'The price', c: 'tradeoff', t: 'What consensus costs', sc: s10,
        b: ['Every write waits for a majority to respond, adding at least one network round trip. If a majority is unreachable, the cluster stops accepting writes entirely.', 'That is the consistency side of CAP in action.'],
        co: ['warn', 'Do not run consensus for all your data. Use it for small, critical facts: who leads, who holds a lock, the current config.'],
        m: { leaders: 1, term: 3, writes: 'ok', canLose: '1 of 3' } },
      { s: 'In practice', c: 'insight', t: 'Where you meet consensus', sc: s11,
        b: ['Most teams never write consensus code. They use a coordination service such as etcd or ZooKeeper, built on Raft or similar.', 'Kubernetes stores its state there, databases use it to pick a primary, and schedulers use it as a lock so only one instance runs each job.'],
        m: { leaders: 1, term: 3, writes: 'ok', canLose: '1 of 3' } },
      { s: 'Recap', c: 'recap', t: 'Consensus in short', sc: s12,
        b: ['<ul class="takeaways"><li>Without care, partitions create two leaders.</li><li>Majority votes per term allow only one leader.</li><li>Writes commit once a majority has them.</li><li>Odd-sized clusters across zones survive the most failures.</li><li>Fencing tokens stop stale leaders from writing.</li></ul>'],
        co: ['next', 'Next: transactions, keeping concurrent changes from tripping over each other.'],
        m: { leaders: 1, term: 3, writes: 'ok', canLose: '1 of 3' } }
    ]
  });
})();

// ---------- Transactions & Isolation ----------
(() => {
  const mk = (o = {}) => scene({
    ana: laptop(-3, 0, 'Ana'), ben: laptop(4, -2, 'Ben'),
    app: box(0, 8, { color: 'blue', label: 'Booking service', scale: .85, ...(o.app || {}) }),
    db: dbx(0, 16, { label: 'seats', ...(o.db || {}) }),
    ...(o.extra || {})
  }, { aa: ln('ana', 'app', { heads: 'both' }), ba: ln('ben', 'app', { heads: 'both' }), ad: ln('app', 'db', { heads: 'both', label: o.q }) }, o.f);
  const both = (o = {}) => [fl('aa ad', { kind: 'mine', bounce: true, rate: .5, ...(o.a || {}) }), fl('ba ad', { kind: 'req', bounce: true, rate: .5, delay: .25, ...(o.b || {}) })];
  const P = (title, lines, o = {}) => panel(7, 14, title, lines, { dx: 40, dy: -50, icon: 'lock', ...o });
  const s1 = mk({ db: { tags: [tg('seat 12A: free', 'green', 'ticket')] }, q: 'read seat, then book', f: [fl('aa ad', { kind: 'mine', bounce: true, rate: .5 })] });
  const s2 = mk({ db: { tags: [tg('12A sold twice', 'red', 'alert')] }, q: 'both read “free”', f: both(), extra: { t: P('Race', ['Ana reads: free', 'Ben reads: free', 'Ana books 12A', '! Ben books 12A'], { icon: 'alert' }) } });
  const s3 = mk({ db: { tags: [tg('12A sold twice', 'red', 'alert')] }, q: 'BEGIN … COMMIT', f: both(), extra: { t: P('A transaction alone…', ['…makes each booking all-or-nothing', '! but both still read “free”', '# isolation decides what they see'], { icon: 'sparkles' }) } });
  const s4 = mk({ db: { tags: [tg('row lock on 12A', 'violet', 'lock')] }, q: 'SELECT … FOR UPDATE', f: both({ b: { hold: 1, kind: 'req' } }), extra: { t: P('Lock the row', ['Ana locks 12A and books it', 'Ben waits for the lock…', '+ then reads: sold'], { icon: 'lock' }) } });
  const s5 = mk({ db: { tags: [tg('UPDATE … WHERE status = free', 'green', 'check')] }, q: 'one atomic UPDATE', f: both(), extra: { t: P('Atomic update', ['UPDATE seats SET owner = Ana', '  WHERE id = 12A AND owner IS NULL', '+ 1 row changed → booked', '+ 0 rows changed → already taken'], { icon: 'zap' }) } });
  const s6 = mk({ db: { tags: [tg('version 7 → 8', 'violet', 'git')] }, q: 'UPDATE … WHERE version = 7', f: both(), extra: { t: P('Optimistic: versions', ['read seat with version 7', 'write only if still version 7', '+ loser sees 0 rows, retries', '# no locks held while thinking'], { icon: 'git' }) } });
  const s7 = scene({ p: panel(0, 0, 'Isolation levels', ['read committed   no dirty reads', 'repeatable read  rows stay stable', 'snapshot         a consistent view', 'serializable     as if one at a time', '# weaker = faster, more anomalies'], { dx: -150, dy: -70, icon: 'layers' }) });
  const s8 = mk({ db: { tags: [tg('2 bookings, 1 seat left', 'red', 'alert')] }, q: 'COUNT(*) then INSERT', f: both(), extra: { t: P('Phantom', ['both count bookings: 99 of 100', 'both insert a new row', '! nothing locked the row', '  that did not exist yet'], { icon: 'alert' }) } });
  const s9 = mk({ db: { tags: [tg('deadlock detected', 'red', 'lock')] }, q: 'lock 12A then 12B / 12B then 12A', f: both({ a: { hold: 1.5 }, b: { hold: 1.5, kind: 'fail' } }), extra: { t: P('Deadlock', ['Ana holds 12A, wants 12B', 'Ben holds 12B, wants 12A', '! database aborts one', '+ lock in a fixed order'], { icon: 'lock' }) } });
  const s10 = mk({ db: { tags: [tg('UNIQUE (flight, seat)', 'green', 'shield')] }, q: 'INSERT booking', f: [fl('aa ad', { kind: 'mine', bounce: true, rate: .5 }), fl('ba ad', { kind: 'fail', rate: .5, delay: .25 })], extra: { t: P('Let the database refuse', ['unique constraint on (flight, seat)', '+ second insert simply fails', '+ correct at every isolation level'], { icon: 'shield' }) } });
  const s11 = mk({ app: { tags: [tg('holding lock while charging card', 'red', 'creditCard')] }, db: { tags: [tg('12A locked 3 s', 'red', 'hourglass')] }, q: 'lock … call payment … commit', extra: { pay: box(8, 6, { scale: .6, color: 'pink', glyph: 'creditCard', label: 'Payments' }) }, f: both({ a: { hold: 2 }, b: { hold: 2.5, kind: 'slow' } }) });
  const s12 = mk({ db: { tags: [tg('hold 12A for 10 min', 'green', 'timer')] }, q: 'reserve → pay → confirm', extra: { pay: box(8, 6, { scale: .6, color: 'pink', glyph: 'creditCard', label: 'Payments' }) }, links: {}, f: both() });
  s12.links.ap = ln('app', 'pay', { heads: 'both', style: 'dashed', label: 'outside the transaction' });
  s12.flows.push(fl('ap', { bounce: true, rate: .4 }));
  const s13 = ext(s10, { e: { t: P('Transactions', ['transactions: all or nothing', 'isolation: what others see', 'atomic updates / versions / locks', 'constraints as the safety net', 'keep transactions short'], { icon: 'listOrdered' }) } });

  defineLesson('transactions', {
    summary: 'Stop two people from booking the same seat. See how transactions, locks and isolation levels handle changes that happen at the same time.',
    minutes: 14, level: 'intermediate',
    metrics: ['seatsLeft', 'sold', 'oversold', 'lockWait'],
    legend: [['mine', 'Ana’s booking'], ['req', 'Ben’s booking'], 'res', 'fail'],
    goals: [['How a race condition double-books a seat', 1], ['How atomic updates avoid the race', 4], ['What isolation levels allow', 6], ['Why phantoms slip past row locks', 7], ['How deadlocks happen and are resolved', 8], ['Why transactions must stay short', 10]],
    steps: [
      { s: 'Last seat', c: 'setup', t: 'One seat left', sc: s1,
        b: ['The booking service checks whether seat 12A is free, and if so, books it. With one user at a time this works perfectly.'],
        m: { seatsLeft: 1, sold: 0, oversold: 'no', lockWait: 0 } },
      { s: 'Race', c: 'problem', t: 'Two people, same moment', sc: s2,
        b: ['Ana and Ben both open seat 12A at the same moment. Both checks run before either booking, and both see “free”.', 'Both bookings succeed. The seat is sold twice.'],
        co: ['warn', 'Check-then-act is the classic race condition. The check is stale by the time you act.'],
        ch: ['+ Ben books at the same time'], m: { seatsLeft: 0, sold: '2 for 1 seat', oversold: 'yes', lockWait: 0 } },
      { s: 'Not enough', c: 'insight', t: 'Wrapping it in a transaction', sc: s3,
        b: ['Putting each booking in a transaction makes its own steps all-or-nothing. But by default the database still lets both transactions read the seat as free.', 'Atomicity is about crashes; <b>isolation</b> is about concurrent users.'],
        co: ['tip', 'Most databases default to “read committed”, which does not prevent this race.'],
        m: { seatsLeft: 0, sold: '2 for 1 seat', oversold: 'yes', lockWait: 0 } },
      { s: 'Lock', c: 'solution', t: 'Lock the row', sc: s4,
        b: ['<code>SELECT … FOR UPDATE</code> locks the seat’s row. Ana gets the lock first and books. Ben’s read waits until Ana commits, then sees the seat is taken.', 'Correct, at the price of Ben waiting a moment.'],
        ch: ['+ Row lock'], m: { seatsLeft: 0, sold: 1, oversold: 'no', lockWait: 40 } },
      { s: 'Atomic', c: 'solution', t: 'Check and write in one step', sc: s5,
        b: ['Simpler still: one statement that only books if the seat is still free. The database runs it atomically.', 'If it changed one row, the booking succeeded; zero rows means someone else got there first.'],
        co: ['tip', 'Whenever the check and the change can be a single statement, make them one.'],
        ch: ['~ Single conditional UPDATE'], m: { seatsLeft: 0, sold: 1, oversold: 'no', lockWait: 2 } },
      { s: 'Versions', c: 'technique', t: 'Optimistic concurrency', sc: s6,
        b: ['For longer edits, read a version number with the data and only write if it has not changed. The loser gets zero rows and retries with fresh data.', 'No locks are held while the user is thinking.'],
        co: ['insight', 'Optimistic control is cheap when conflicts are rare and painful when they are common.'],
        m: { seatsLeft: 0, sold: 1, oversold: 'no', lockWait: 0 } },
      { s: 'Levels', c: 'insight', t: 'Isolation levels', sc: s7,
        b: ['Databases offer several isolation levels. Stronger levels hide more anomalies but need more locking or more aborted transactions.', 'Serializable behaves as if transactions ran one at a time.'],
        m: { seatsLeft: 0, sold: 1, oversold: 'no', lockWait: 0 } },
      { s: 'Phantom', c: 'problem', t: 'Phantoms', sc: s8,
        b: ['A flight allows 100 bookings. Each transaction counts the bookings, sees 99, and inserts a new one.', 'Row locks cannot help: the row they collide on did not exist yet. Both inserts succeed and the flight has 101.'],
        m: { seatsLeft: '—', sold: '2 for 1 seat', oversold: 'yes', lockWait: 0 } },
      { s: 'Deadlock', c: 'problem', t: 'Deadlocks', sc: s9,
        b: ['Ana’s transaction locks 12A and then wants 12B; Ben’s locks 12B and wants 12A. Each waits for the other forever.', 'The database detects the cycle and aborts one of them, which must retry.'],
        co: ['tip', 'Acquire locks in a consistent order, such as by seat id, and deadlocks cannot form.'],
        m: { seatsLeft: '—', sold: '—', oversold: 'no', lockWait: 1000 } },
      { s: 'Constraint', c: 'solution', t: 'Let constraints guard you', sc: s10,
        b: ['A unique constraint on (flight, seat) makes the database refuse a second booking, whatever the isolation level or application bug.', 'Encode invariants as constraints wherever possible.'],
        co: ['insight', 'Constraints are the last line of defence that does not depend on everyone writing perfect code.'],
        ch: ['+ UNIQUE (flight, seat)'], m: { seatsLeft: 0, sold: 1, oversold: 'no', lockWait: 0 } },
      { s: 'Slow lock', c: 'problem', t: 'Holding locks too long', sc: s11,
        b: ['The service locks the seat, then calls the payment provider, then commits. Payment takes three seconds.', 'Every other request for that seat waits the whole time, and connections pile up.'],
        co: ['warn', 'Never make network calls inside a database transaction.'],
        m: { seatsLeft: 1, sold: 0, oversold: 'no', lockWait: 3000 } },
      { s: 'Hold', c: 'solution', t: 'Reserve, then confirm', sc: s12,
        b: ['Split it into short steps: a quick transaction marks the seat as held for ten minutes; payment happens outside any transaction; a second quick transaction confirms.', 'Expired holds are released automatically.'],
        ch: ['+ Hold with expiry', '~ Payment outside the transaction'], m: { seatsLeft: 0, sold: 1, oversold: 'no', lockWait: 2 } },
      { s: 'Recap', c: 'recap', t: 'Transactions in short', sc: s13,
        b: ['<ul class="takeaways"><li>Check-then-act races double-book.</li><li>Atomic updates, versions or locks close the race.</li><li>Isolation levels trade anomalies for speed.</li><li>Constraints catch what code misses.</li><li>Keep transactions short and free of network calls.</li></ul>'],
        co: ['next', 'Next: storing files and media, which do not belong in the database at all.'],
        m: { seatsLeft: 0, sold: 1, oversold: 'no', lockWait: 2 } }
    ]
  });
})();

// ---------- Files & Media ----------
(() => {
  const mk = (o = {}) => scene({
    u: laptop(0, 0, 'Users'),
    app: box(0, 9, { color: 'blue', label: 'App servers', ...(o.app || {}) }),
    db: dbx(-6, 16, { label: 'Database', scale: .85, ...(o.db || {}) }),
    ...(o.obj ? { obj: box(7, 16, { color: 'teal', glyph: 'cloud', label: 'Object storage', w: 2, h: 1.6, ...(o.objO || {}) }) } : {}),
    ...(o.extra || {})
  }, {
    ua: ln('u', 'app', { heads: 'both' }), ad: ln('app', 'db', { heads: 'both' }),
    ...(o.obj ? { ao: ln('app', 'obj', { heads: 'both', style: o.aoStyle || 'solid' }) } : {}),
    ...(o.links || {})
  }, o.f);
  const s1 = mk({ db: { tags: [tg('photos as BLOBs', 'amber', 'image')] }, f: [fl('ua ad', { kind: 'heavy', bounce: true, rate: .8 })] });
  const s2 = mk({ app: { cpu: .95, heat: .5 }, db: { heat: .7, tags: [tg('+2 TB / day', 'red', 'alert')] }, f: [fl('ua ad', { kind: 'heavy', bounce: true, rate: 2, speed: .5 }), fl('ua', { kind: 'fail', rate: .5 })] });
  const s3 = mk({ obj: true, db: { tags: [tg('only metadata', 'green', 'fileText')] }, f: [fl('ua ao', { kind: 'heavy', rate: 1 }), fl('ad', { kind: 'write', rate: 1, delay: .8 })] });
  const s4 = mk({ obj: true, app: { cpu: .85, heat: .3, tags: [tg('relaying every byte', 'amber', 'activity')] }, f: [fl('ua ao', { kind: 'heavy', bounce: true, rate: 1.6, speed: .6 })] });
  const pre = { up: ln('u', 'obj', { heads: 'both', label: 'upload with signed URL', via: [[6, 4]] }) };
  const s5 = mk({ obj: true, app: { cpu: .2 }, links: pre, f: [fl('ua', { bounce: true, rate: .8 }), fl('up', { kind: 'heavy', rate: 1, delay: .5 }), fl('ad', { kind: 'write', rate: .5, delay: 1.5 })] });
  const s6 = mk({ obj: true, app: { cpu: .2 }, objO: { tags: [tg('part 3 of 8 retried', 'amber', 'refresh')] }, links: pre, f: [fl('up', { kind: 'heavy', rate: 3, speed: 1.2 })] });
  const proc = { q: queue(9, 9, 3, { dir: [1, 0], len: 3, kind: 'msg', label: 'jobs' }), w: box(14, 12, { scale: .7, color: 'orange', glyph: 'image', label: 'Resizer' }) };
  const procL = { oq: ln('obj', 'w', { label: 'uploaded event', via: [[12, 16]] }) };
  const s7 = mk({ obj: true, app: { cpu: .2 }, objO: { tags: [tg('thumb · small · large', 'green', 'image')] }, extra: { w: proc.w }, links: { ...pre, ...procL }, f: [fl('up', { kind: 'heavy', rate: .8 }), fl('oq', { kind: 'msg', bounce: true, rate: .6, hold: .8 })] });
  const cdn = { cdn: box(6, 4, { color: 'teal', glyph: 'globe', label: 'CDN', w: 1.6, h: 1.3, tags: [tg('cached near users', 'green', 'zap')] }) };
  const s8 = mk({ obj: true, app: { cpu: .2 }, extra: { ...cdn, w: proc.w }, links: { uc: ln('u', 'cdn', { heads: 'both' }), co: ln('cdn', 'obj', { heads: 'both', style: 'dashed' }), ...procL }, f: [fl('uc', { bounce: true, kind: 'req', back: 'res', rate: 2 }), fl('co', { bounce: true, rate: .2 })] });
  const s9 = mk({ obj: true, app: { cpu: .2 }, objO: { tags: [tg('240p · 720p · 1080p segments', 'violet', 'video')] }, extra: { ...cdn, w: box(14, 12, { scale: .7, color: 'orange', glyph: 'video', label: 'Transcoder', cpu: .9 }) }, links: { uc: ln('u', 'cdn', { heads: 'both', label: '2-second chunks' }), co: ln('cdn', 'obj', { heads: 'both', style: 'dashed' }), ...procL },
    f: [fl('uc', { bounce: true, rate: 2.5, speed: 1.2 }), fl('oq', { kind: 'msg', bounce: true, rate: .5, hold: 1.5 })] });
  const s10 = mk({ obj: true, app: { cpu: .2 }, db: { tags: [tg('status: processing → ready', 'violet', 'refresh')] }, extra: { w: proc.w }, links: { ...procL, wd: ln('w', 'db', { label: 'mark ready', via: [[14, 20], [-2, 20]] }) }, f: [fl('oq', { kind: 'msg', rate: .5 }), fl('wd', { kind: 'write', rate: .5, delay: 1 })] });
  const s11 = mk({ obj: true, objO: { tags: [tg('hot → cool → archive', 'green', 'layers')] }, extra: { cold: box(14, 20, { scale: .7, color: 'gray', glyph: 'box', label: 'Archive tier', tags: [tg('after 90 days', 'gray', 'clock')] }) }, links: { oc: ln('obj', 'cold', { style: 'dashed', label: 'lifecycle rule' }) }, f: [fl('oc', { kind: 'heavy', rate: .4 })] });
  const s12 = mk({ obj: true, objO: { tags: [tg('bucket is public!', 'red', 'eye')] }, extra: { bad: laptop(14, 8, 'Anyone', { labelIcon: 'eye' }) }, links: { bo: ln('bad', 'obj', { heads: 'both' }) }, f: [fl('bo', { kind: 'poison', bounce: true, rate: 1 })] });
  const s13 = ext(s8, { e: { p: panel(-10, 8, 'Files & media', ['bytes → object storage', 'metadata → database', 'uploads: signed URLs, in parts', 'processing: async jobs', 'downloads: CDN', 'lifecycle rules + private buckets'], { dx: -220, dy: -40, icon: 'image' }) } });

  defineLesson('files-media', {
    summary: 'Store photos and videos where they belong, upload them without choking your servers, and deliver them fast and cheaply.',
    minutes: 14, level: 'intermediate',
    metrics: ['dbGrowth', 'appTraffic', 'imgLoad', 'storeCost'],
    legend: ['req', 'res', ['heavy', 'file bytes'], ['msg', 'event / job'], ['write', 'metadata write'], 'fail'],
    goals: [['Why files belong in object storage', 2], ['How signed URLs keep file bytes off your servers', 4], ['Why processing should happen in the background', 6], ['How video is prepared for streaming', 9], ['How lifecycle rules cut storage cost', 10]],
    steps: [
      { s: 'BLOBs', c: 'setup', t: 'Photos inside the database', sc: s1,
        b: ['The first version stores each uploaded photo directly in a database column. It is simple and backups include everything.', 'At small scale, this is fine.'],
        m: { dbGrowth: '+2 GB / day', appTraffic: 'every photo, both ways', imgLoad: 180, storeCost: '—' } },
      { s: 'It chokes', c: 'problem', t: 'The database fills with bytes', sc: s2,
        b: ['Uploads grow to 2 TB a day. The database grows huge, backups take hours, and serving a photo means pulling megabytes through the database and the app.', 'Expensive database storage and memory are spent on data it never queries.'],
        ch: ['~ +2 TB / day'], m: { dbGrowth: '+2 TB / day', appTraffic: 'every photo, both ways', imgLoad: 450, storeCost: '—' } },
      { s: 'Object storage', c: 'solution', t: 'Bytes in object storage', sc: s3,
        b: ['Put the file bytes in <b>object storage</b>, a service that stores files by key, cheaply and durably. Keep only metadata in the database: owner, size, key, status.', 'The database shrinks back to normal.'],
        co: ['tip', 'Object storage is designed to never lose data, keeping copies across several data centres for you.'],
        ch: ['+ Object storage', '~ Database keeps metadata only'], m: { dbGrowth: '+1 GB / day', appTraffic: 'every photo, both ways', imgLoad: 260, storeCost: '$16,800' } },
      { s: 'Through servers', c: 'problem', t: 'Bytes still pass through the app', sc: s4,
        b: ['Uploads still go user → app server → object storage, so every byte crosses your servers twice. App servers spend their capacity relaying files.', 'Large uploads also tie up connections for minutes.'],
        m: { dbGrowth: '+1 GB / day', appTraffic: '2 TB / day relayed', imgLoad: 320, storeCost: '$16,800' } },
      { s: 'Presigned', c: 'solution', t: 'Upload directly with a signed URL', sc: s5,
        b: ['The app checks the user may upload, then returns a <b>presigned URL</b>: a link that allows one upload to one key for a few minutes.', 'The browser sends the file straight to object storage. Your servers handle only small requests.'],
        co: ['tip', 'Downloads of private files work the same way: a short-lived signed link instead of streaming through the app.'],
        ch: ['+ Presigned upload URLs'], m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 260, storeCost: '$16,800' } },
      { s: 'In parts', c: 'technique', t: 'Large files in parts', sc: s6,
        b: ['A 2 GB video over a flaky connection is likely to fail halfway. <b>Multipart upload</b> splits it into chunks that upload in parallel and retry individually.', 'A failure costs one chunk, not the whole file.'],
        ch: ['+ Multipart uploads'], m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 260, storeCost: '$16,800' } },
      { s: 'Processing', c: 'technique', t: 'Resize in the background', sc: s7,
        b: ['Phones upload 12-megapixel photos, but feeds need small thumbnails. When an upload finishes, storage emits an event and a worker produces small, medium and large versions.', 'Users download the size they need.'],
        co: ['tip', 'Never make the user wait for processing. Accept the upload, then work in the background.'],
        ch: ['+ Upload event', '+ Resize worker'], m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 120, storeCost: '$16,800' } },
      { s: 'CDN', c: 'solution', t: 'Serve through a CDN', sc: s8,
        b: ['Put a CDN in front of object storage. Popular images are served from edges near users, and storage is only asked on a miss.', 'Photo loads drop to tens of milliseconds and bandwidth costs fall.'],
        ch: ['+ CDN in front of storage'], m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 35, storeCost: '$16,800' } },
      { s: 'Video', c: 'technique', t: 'Video needs more work', sc: s9,
        b: ['Video is transcoded into several resolutions and cut into short segments. The player picks the quality that fits the connection and switches as it changes.', 'Each segment is just another file on the CDN.'],
        co: ['insight', 'Adaptive streaming turns one huge download into many small cacheable ones.'],
        ch: ['+ Transcoder', '+ Segmented renditions'], m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 35, storeCost: '$16,800' } },
      { s: 'In step', c: 'technique', t: 'Keep metadata in step', sc: s10,
        b: ['The database row and the files can disagree: a row for an upload that never finished, or files with no row. Track a status: <i>uploading</i>, <i>processing</i>, <i>ready</i>.', 'Show only ready items, and clean up stuck ones with a periodic job.'],
        ch: ['+ Status field', '+ Cleanup job'], m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 35, storeCost: '$16,800' } },
      { s: 'Lifecycle', c: 'solution', t: 'Move old files to cheaper tiers', sc: s11,
        b: ['Most files are rarely viewed after a few weeks. <b>Lifecycle rules</b> move them automatically to cheaper storage classes, and finally to an archive tier.', 'Storage cost falls by more than half.'],
        co: ['tip', 'Archive tiers are cheap to keep but slow and costly to read. Only archive what is truly cold.'],
        ch: ['+ Lifecycle rules'], m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 35, storeCost: '≈ $6,300' } },
      { s: 'Public bucket', c: 'problem', t: 'The public bucket', sc: s12,
        b: ['Someone makes the bucket public “to fix a bug”. Every private document in it is now downloadable by anyone who guesses or finds a key.', 'This is one of the most common causes of data leaks.'],
        co: ['warn', 'Keep buckets private, block public access at the account level, and hand out signed URLs.'],
        m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 35, storeCost: '≈ $6,300' } },
      { s: 'Recap', c: 'recap', t: 'Files and media in short', sc: s13,
        b: ['<ul class="takeaways"><li>Bytes go to object storage; metadata to the database.</li><li>Signed URLs keep uploads and downloads off your servers.</li><li>Split big uploads; process in the background.</li><li>Serve through a CDN; stream video in segments.</li><li>Use lifecycle rules and keep buckets private.</li></ul>'],
        co: ['next', 'Next chapter: how services talk to each other.'],
        m: { dbGrowth: '+1 GB / day', appTraffic: 'small requests only', imgLoad: 35, storeCost: '≈ $6,300' } }
    ]
  });
})();
