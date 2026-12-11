// ==========================================
// CHAPTER 3 — DATA & STORAGE (part 1)
// ==========================================

// ---------- SQL vs NoSQL ----------
(() => {
  const P = (title, lines, o = {}) => panel(7, 14, title, lines, { dx: 30, dy: -60, ...o });
  const app = box(0, 6, { color: 'blue', label: 'App' });
  const sql = (o = {}) => dbx(0, 14, { label: 'SQL database', color: 'violet', ...o });
  const s1 = scene({ app, db: sql(), p: P('users · orders', ['users  id | name   | email', '       7  | Alice  | a@…', 'orders id | user_id | total', '       91 | 7       | $40', '# rows, columns, foreign keys'], { icon: 'listOrdered' }) },
    { ad: ln('app', 'db', { heads: 'both', label: 'JOIN users ↔ orders' }) }, [fl('ad', { bounce: true, rate: 1 })]);
  const s2 = scene({ app, db: sql({ tags: [tg('BEGIN … COMMIT', 'green', 'lock')] }), p: P('One transaction', ['− $40 from Alice’s balance', '+ order 91 for $40', '= both happen, or neither'], { icon: 'lock' }) },
    { ad: ln('app', 'db', { heads: 'both' }) }, [fl('ad', { bounce: true, rate: 1, kind: 'write' })]);
  const s3 = scene({ app: box(0, 6, { color: 'blue', label: 'App', cpu: .5 }), db: sql({ heat: .6, tags: [tg('one machine for all writes', 'red', 'alert')] }), p: P('Growing pains', ['! ALTER TABLE on 2 billion rows', '! every product type needs new columns', '! writes limited to one machine'], { icon: 'alert' }) },
    { ad: ln('app', 'db', { heads: 'both' }) }, [fl('ad', { bounce: true, rate: 3, kind: 'slow' })]);
  const s4 = scene({ app, d: docs(0, 14, { n: 4, color: 'green', glyph: 'fileText', label: 'Document store' }), p: P('product 17', ['{ "name": "Lamp",', '  "price": 40,', '  "specs": { "watts": 9 },', '  "reviews": [ … ] }', '# one document, read in one go'], { icon: 'fileText' }) },
    { ad: ln('app', 'd', { heads: 'both', label: 'get product 17' }) }, [fl('ad', { bounce: true, rate: 1.2 })]);
  const s5 = scene({ app, kv: box(0, 14, { color: 'orange', glyph: 'key', label: 'Key–value store', w: 2, h: 1.6 }), p: P('Keys and values', ['session:42 → { user: 7 }', 'cart:7     → [17, 3]', '# get / put by key, nothing else'], { icon: 'key' }) },
    { ak: ln('app', 'kv', { heads: 'both', label: 'GET cart:7' }) }, [fl('ak', { bounce: true, rate: 2.5, speed: 1.4 })]);
  const s6 = scene({ p: panel(0, 0, 'Trade-offs', ['            joins  transactions  schema', 'relational  yes    yes           fixed', 'document    some   per document  flexible', 'key–value   no     limited       none', '# flexible storage moves rules into code'], { dx: -170, dy: -70, icon: 'scale' }) });
  const both = { app: box(0, 6, { color: 'blue', label: 'App' }), db: sql({ x: -5, y: 14, tags: [tg('orders · payments', 'violet')] }), kv: box(5, 13, { color: 'orange', glyph: 'key', label: 'Key–value', w: 1.7, h: 1.4, tags: [tg('sessions · carts', 'amber')] }) };
  const s7 = scene(both, { ad: ln('app', 'db', { heads: 'both' }), ak: ln('app', 'kv', { heads: 'both' }) }, [fl('ad', { bounce: true, rate: .8, kind: 'write' }), fl('ak', { bounce: true, rate: 2 })]);
  const s8 = scene({ ...both, se: box(-1, 22, { color: 'teal', glyph: 'search', label: 'Search engine', w: 1.8, h: 1.4, tags: [tg('“blue lamp”', 'teal', 'search')] }) },
    { ad: ln('app', 'db', { heads: 'both' }), ak: ln('app', 'kv', { heads: 'both' }), cs: ln('db', 'se', { label: 'change stream', style: 'dashed' }), as: ln('app', 'se', { heads: 'both', via: [[-8, 18]] }) },
    [fl('ad', { bounce: true, rate: .6, kind: 'write' }), fl('cs', { kind: 'write', rate: .6 }), fl('as', { bounce: true, rate: 1 })]);
  const sp = (k, x, y, c, g, l) => box(x, y, { color: c, glyph: g, label: l, scale: .62 });
  const s9 = scene({ app, a: sp(0, -6, 14, 'violet', 'database', 'Relational'), b: sp(0, -2, 15.5, 'orange', 'key', 'Key–value'), c: sp(0, 2, 17, 'teal', 'search', 'Search'), d: sp(0, 6, 18.5, 'green', 'trendingUp', 'Time series'), e: sp(0, 10, 20, 'pink', 'git', 'Graph') },
    { a1: ln('app', 'a', { heads: 'none', style: 'dashed' }), a2: ln('app', 'b', { heads: 'none', style: 'dashed' }), a3: ln('app', 'c', { heads: 'none', style: 'dashed' }), a4: ln('app', 'd', { heads: 'none', style: 'dashed' }), a5: ln('app', 'e', { heads: 'none', style: 'dashed' }) },
    ['a1', 'a2', 'a3', 'a4', 'a5'].map((l, i) => fl(l, { bounce: true, rate: .4, delay: i * .3 })));
  const s10 = ext(s7, { e: { p: P('Choosing', ['relationships + transactions → SQL', 'self-contained records → documents', 'simple lookups at scale → key–value', 'text search → search engine', '# start with SQL unless you know why not'], { icon: 'signpost', dx: 60 }) } });

  defineLesson('sql-nosql', {
    summary: 'Relational databases, document stores and key–value stores each make different promises. Learn what you gain and give up with each.',
    minutes: 11, level: 'beginner',
    metrics: ['joins', 'tx', 'schema', 'scaleOut'],
    legend: ['req', 'res', 'write'],
    goals: [['What transactions guarantee', 1], ['Where relational databases start to hurt', 2], ['How key–value stores trade features for speed', 4], ['Why many systems use more than one database', 6], ['How to keep a search index in sync', 7]],
    steps: [
      { s: 'Tables', c: 'setup', t: 'Data in tables', sc: s1,
        b: ['A <b>relational</b> (SQL) database stores data in tables with fixed columns. Rows refer to each other by id, so an order points at the user who placed it.', 'A query can <b>join</b> tables to answer questions like “all orders by Alice”.'],
        m: { joins: 'yes', tx: 'yes', schema: 'fixed', scaleOut: 'hard' } },
      { s: 'Transactions', c: 'technique', t: 'All or nothing', sc: s2,
        b: ['When Alice buys something, her balance goes down and an order is created. A <b>transaction</b> groups those changes so they all happen, or none do.', 'Even if the server crashes halfway, the database never shows money gone without an order.'],
        co: ['tip', 'These guarantees are often summarised as ACID: atomic, consistent, isolated, durable.'],
        m: { joins: 'yes', tx: 'yes', schema: 'fixed', scaleOut: 'hard' } },
      { s: 'Growing pains', c: 'problem', t: 'Where relational gets hard', sc: s3,
        b: ['As data grows, changing the schema of a huge table becomes risky, and records with very different shapes do not fit neat columns.', 'Most relational databases also send every write to one main machine, which caps write throughput.'],
        co: ['insight', 'Joins and transactions are easiest when everything lives on one machine. That is also what limits scaling.'],
        m: { joins: 'yes', tx: 'yes', schema: 'fixed', scaleOut: 'hard' } },
      { s: 'Documents', c: 'technique', t: 'Document stores', sc: s4,
        b: ['A <b>document store</b> keeps each record as a nested document, like JSON. A product and its specs and reviews live together and come back in one read.', 'Documents can differ in shape, and stores are built to spread documents across many machines.'],
        co: ['tip', 'Documents work best when you mostly read one record at a time. Queries across many documents are harder.'],
        ch: ['+ Document store'], m: { joins: 'limited', tx: 'per doc', schema: 'flexible', scaleOut: 'easy' } },
      { s: 'Key–value', c: 'technique', t: 'Key–value stores', sc: s5,
        b: ['A <b>key–value store</b> does one thing: given a key, return its value. No joins, no queries on the value.', 'In return it is extremely fast and easy to spread across many machines. Sessions, carts and caches fit it well.'],
        ch: ['+ Key–value store'], m: { joins: 'no', tx: 'limited', schema: 'none', scaleOut: 'easy' } },
      { s: 'Trade-offs', c: 'tradeoff', t: 'Nothing is free', sc: s6,
        b: ['Each step away from relational buys easier scaling by giving up joins, cross-record transactions or schema checks.', 'Those jobs do not disappear. Your application code now has to do them.'],
        co: ['warn', '“Schemaless” usually means the schema lives in your code instead, and every old record format must still be handled.'],
        m: { joins: 'limited', tx: 'limited', schema: 'flexible', scaleOut: 'easy' } },
      { s: 'Use both', c: 'solution', t: 'Use each for what it is good at', sc: s7,
        b: ['Real systems mix them. Orders and payments stay in a relational database for transactions; sessions and carts go in a key–value store for speed.', 'Each store handles the part of the data that suits it.'],
        ch: ['+ SQL for orders', '+ Key–value for sessions and carts'], m: { joins: 'yes', tx: 'yes', schema: 'flexible', scaleOut: 'easy' } },
      { s: 'Search', c: 'problem', t: 'Searching text', sc: s8,
        b: ['Users want to type “blue lamp” and get relevant products. Neither store ranks text well.', 'A <b>search engine</b> builds an index for that, fed by a stream of changes from the main database.'],
        co: ['tip', 'The database stays the source of truth. The search index is a copy that may lag a few seconds behind.'],
        ch: ['+ Search engine', '+ Change stream from the database'], m: { joins: 'yes', tx: 'yes', schema: 'flexible', scaleOut: 'easy' } },
      { s: 'Specialists', c: 'insight', t: 'Specialist databases', sc: s9,
        b: ['Other shapes of data have their own stores: time-series databases for metrics, graph databases for networks of relationships, search engines for text.', 'Each is excellent at one kind of query.'],
        co: ['insight', 'Every extra database is something to run, back up and keep in sync. Add one only when it clearly earns its keep.'],
        m: { joins: 'yes', tx: 'yes', schema: 'flexible', scaleOut: 'easy' } },
      { s: 'Recap', c: 'recap', t: 'Choosing a database', sc: s10,
        b: ['<ul class="takeaways"><li>Relational: joins, transactions and a fixed schema.</li><li>Document: whole records together, flexible shape.</li><li>Key–value: fast lookups by key, little else.</li><li>Mix stores by job; keep one source of truth.</li></ul>'],
        co: ['next', 'Next: indexes, the reason a lookup in a billion rows can still be instant.'],
        m: { joins: 'yes', tx: 'yes', schema: 'flexible', scaleOut: 'easy' } }
    ]
  });
})();

// ---------- Indexes ----------
(() => {
  const P = (title, lines, o = {}) => panel(6, 14, title, lines, { dx: 34, dy: -70, icon: 'search', ...o });
  const tree = (o = {}) => ({
    r: box(-2, 22, { scale: .42, color: 'violet', glyph: 'listOrdered', label: 'root' }),
    b1: box(-6, 26, { scale: .38, color: 'violet', glyph: 'list', label: 'A–M' }),
    b2: box(1, 28, { scale: .38, color: 'violet', glyph: 'list', label: 'N–Z' }),
    l1: box(-9, 30, { scale: .32, color: 'white', glyph: 'file', label: '' }),
    l2: box(-5, 31, { scale: .32, color: 'white', glyph: 'file', label: '' }),
    l3: box(-1, 32, { scale: .32, color: o.hit || 'white', glyph: 'file', label: '' }),
    l4: box(3, 33, { scale: .32, color: 'white', glyph: 'file', label: '' })
  });
  const treeLinks = { t1: ln('r', 'b1', { heads: 'none' }), t2: ln('r', 'b2', { heads: 'none' }), t3: ln('b1', 'l1', { heads: 'none' }), t4: ln('b1', 'l2', { heads: 'none' }), t5: ln('b2', 'l3', { heads: 'none' }), t6: ln('b2', 'l4', { heads: 'none' }) };
  const base = (o = {}) => scene({
    app: box(0, 6, { color: 'blue', label: 'App' }),
    db: dbx(0, 15, { label: 'users · 50 M rows', ...(o.db || {}) }),
    ...(o.extra || {})
  }, { ad: ln('app', 'db', { heads: 'both', label: o.q }), ...(o.links || {}) }, o.f || [fl('ad', { bounce: true, rate: .6, kind: 'slow', hold: 1.6, speed: .5 })]);
  const scan = { heat: .7, tags: [tg('reading every row', 'red', 'layers')] };
  const fast = (n) => [fl('ad', { bounce: true, rate: n || 1.6 })];
  const s1 = base({ q: "WHERE email = 'alice@…'", db: scan });
  const s2 = base({ q: "WHERE email = 'alice@…'", db: scan, extra: { p: P('A phone book', ['Names are sorted, so you open', 'the middle, then a half, then a', 'half again: about 25 looks for', '50 million names, not 50 million.'], { icon: 'book' }) } });
  const s3 = base({ q: "WHERE email = 'alice@…'", db: { tags: [tg('index on email', 'green', 'listOrdered')] }, extra: tree({ hit: 'green' }), links: { ...treeLinks, it: ln('db', 'r', { heads: 'none', style: 'dashed' }) }, f: fast() });
  const s4 = base({ q: 'index lookup', db: { tags: [tg('4 levels', 'green', 'layers')] }, extra: { ...tree({ hit: 'green' }), p: P('Why so shallow', ['each page holds ~ 500 keys', 'level 1 → 500', 'level 2 → 250,000', 'level 3 → 125 million', '= 3–4 page reads for any row'], { icon: 'layers', dx: 50 }) }, links: treeLinks, f: fast() });
  const s5 = base({ q: 'INSERT user', db: { tags: [tg('table + 1 index', 'amber', 'database')] }, extra: tree({ hit: 'violet' }), links: { ...treeLinks, it: ln('db', 'r', { heads: 'none', style: 'dashed' }) }, f: [fl('ad', { bounce: true, rate: 1.2, kind: 'write' })] });
  const s6 = base({ q: "WHERE country = 'NZ' AND city = 'Auckland'", db: { tags: [tg('index (country, city)', 'green', 'listOrdered')] }, extra: { p: P('Column order matters', ['index (country, city) helps:', '+ country = NZ', '+ country = NZ AND city = …', '! city = Auckland alone', '# like a phone book: surname, then first name'], { icon: 'listOrdered' }) }, f: fast() });
  const s7 = base({ q: "WHERE email LIKE '%@gmail.com'", db: scan, extra: { p: P('Leading wildcard', ['sorted by the start of the text', '%@gmail.com has no known start', '! the index cannot narrow it down'], { icon: 'alert' }) } });
  const s8 = base({ q: "WHERE active = true", db: { heat: .7, tags: [tg('90% of rows match', 'red', 'layers')] }, extra: { p: P('Low selectivity', ['index on active (true / false)', '90% of users are active', '! reading through the index is', '  slower than scanning the table'], { icon: 'filter' }) } });
  const s9 = base({ q: "WHERE email = 'alice@…'", db: { tags: [tg('index on email', 'green', 'listOrdered')] }, extra: { p: P('EXPLAIN', ['Index Scan using users_email_idx', '  rows=1  cost=0.43..8.45', '+ uses the index, reads 1 row', '# check the plan, do not guess'], { icon: 'search' }) }, f: fast() });
  const s10 = base({ q: 'SELECT name WHERE email = …', db: { tags: [tg('index (email, name)', 'green', 'listOrdered')] }, extra: { p: P('Covering index', ['the index already holds email + name', '+ answer straight from the index', '+ no trip to the table at all'], { icon: 'layers' }) }, f: fast(2.2) });
  const s11 = base({ q: "WHERE email = 'alice@…'", db: { tags: [tg('index on email', 'green', 'listOrdered')] }, extra: { ...tree({ hit: 'green' }), p: P('Index rules', ['index the columns you filter on', 'most selective / equality first', 'avoid leading wildcards', 'every index slows writes', 'read the query plan'], { icon: 'listOrdered', dx: 50 }) }, links: treeLinks, f: fast() });

  defineLesson('indexes', {
    summary: 'Find one row among millions without reading them all, and learn what indexes cost in return.',
    minutes: 12, level: 'beginner',
    metrics: ['p95', 'rows', 'writeCost', 'indexes'],
    legend: [['slow', 'full table scan'], 'req', 'res', 'write'],
    goals: [['Why a query without an index reads every row', 0], ['Why a B-tree index needs only a few reads', 3], ['What every index costs on writes', 4], ['Why column order in an index matters', 5], ['When an index cannot help', 6]],
    steps: [
      { s: 'Slow query', c: 'problem', t: 'Finding one user takes seconds', sc: s1,
        b: ['Logging in looks up a user by email. With 50 million rows and nothing to guide it, the database reads them one by one: a <b>full table scan</b>.', 'Each login takes over two seconds and the disk is busy the whole time.'],
        m: { p95: 2300, rows: '50 M', writeCost: 1, indexes: 0 } },
      { s: 'Phone book', c: 'insight', t: 'Think of a phone book', sc: s2,
        b: ['Nobody reads a phone book from the first page. Because names are sorted, you jump to the middle, then to a half of that, and so on.', 'Sorting is what turns millions of looks into a couple of dozen.'],
        m: { p95: 2300, rows: '50 M', writeCost: 1, indexes: 0 } },
      { s: 'Add index', c: 'solution', t: 'Add an index on email', sc: s3,
        b: ['An <b>index</b> is a separate, sorted structure that maps each email to the row where it lives. Most databases use a <b>B-tree</b>: a wide, shallow tree of sorted pages.', 'The login query now walks a few pages of the tree and lands on exactly one row.'],
        co: ['tip', 'Primary keys get an index automatically. Columns you search by usually need one too.'],
        ch: ['+ Index on users.email'], m: { p95: 2, rows: 1, writeCost: 2, indexes: 1 } },
      { s: 'Why shallow', c: 'insight', t: 'Why the tree stays shallow', sc: s4,
        b: ['Each page in a B-tree holds hundreds of keys, so each level multiplies the reach by hundreds. Three or four levels cover over a hundred million rows.', 'The top levels are read so often that they stay in memory.'],
        m: { p95: 2, rows: 1, writeCost: 2, indexes: 1 } },
      { s: 'Writes pay', c: 'tradeoff', t: 'Indexes slow down writes', sc: s5,
        b: ['Every insert or update now changes the table <b>and</b> each index on it, keeping them sorted. Ten indexes means about eleven writes per insert.', 'Indexes also take disk space and memory.'],
        co: ['warn', 'Do not index everything “just in case”. Add indexes for queries you actually run.'],
        m: { p95: 2, rows: 1, writeCost: 2, indexes: 1 } },
      { s: 'Column order', c: 'technique', t: 'Multi-column indexes', sc: s6,
        b: ['An index on <code>(country, city)</code> is sorted by country first, then by city within each country.', 'It helps queries on country, or country and city together, but not on city alone, just as a phone book sorted by surname cannot find everyone called Sam.'],
        co: ['tip', 'Put the columns you always filter by with equality first.'],
        m: { p95: 2, rows: 1, writeCost: 2, indexes: 1 } },
      { s: 'Wildcards', c: 'problem', t: 'When the index cannot help', sc: s7,
        b: ['Searching for emails ending in <code>@gmail.com</code> uses <code>LIKE \'%@gmail.com\'</code>. The index is sorted by the start of each email, which this query does not know.', 'The database falls back to scanning everything.'],
        co: ['tip', 'For search inside text, use a full-text index or a search engine.'],
        m: { p95: 2300, rows: '50 M', writeCost: 2, indexes: 1 } },
      { s: 'Selectivity', c: 'problem', t: 'Indexes on common values', sc: s8,
        b: ['An index on a true/false column where 90% of rows are true barely narrows anything. Jumping through the index to fetch most of the table is slower than just reading it.', 'The database may ignore such an index, and it still costs on every write.'],
        ch: ['+ Index on active'], m: { p95: 2600, rows: '50 M', writeCost: 3, indexes: 2 } },
      { s: 'EXPLAIN', c: 'technique', t: 'Ask the database', sc: s9,
        b: ['Running <code>EXPLAIN</code> on a query shows the plan the database chose: which index, how many rows it expects to read.', 'It replaces guessing with evidence. Drop indexes the planner never uses.'],
        ch: ['− Index on active'], m: { p95: 2, rows: 1, writeCost: 2, indexes: 1 } },
      { s: 'Covering', c: 'technique', t: 'Covering indexes', sc: s10,
        b: ['If the index itself contains every column the query needs, the database can answer from the index without visiting the table at all.', 'Adding <code>name</code> to the email index makes the login lookup a single small read.'],
        ch: ['~ Index (email) → (email, name)'], m: { p95: 1, rows: 1, writeCost: 2, indexes: 1 } },
      { s: 'Recap', c: 'recap', t: 'Indexes in short', sc: s11,
        b: ['<ul class="takeaways"><li>Without an index, lookups scan the whole table.</li><li>B-tree indexes find any row in a few page reads.</li><li>Each index makes every write a little slower.</li><li>Column order matters; leading wildcards and common values defeat indexes.</li><li>Use EXPLAIN to see what the database really does.</li></ul>'],
        co: ['next', 'Next: what happens inside the storage engine when data is written to disk.'],
        m: { p95: 2, rows: 1, writeCost: 2, indexes: 1 } }
    ]
  });
})();

// ---------- Storage Engines ----------
(() => {
  const P = (title, lines, o = {}) => panel(7, 14, title, lines, { dx: 34, dy: -60, icon: 'database', ...o });
  const mk = (o = {}) => scene({
    app: box(0, 0, { color: 'blue', label: 'App', scale: .85 }),
    mem: box(0, 8, { color: 'yellow', glyph: 'cpu', label: 'Memory', w: 2, h: 1.3, ...(o.mem || {}) }),
    disk: dbx(0, 17, { label: o.diskLabel || 'Disk', color: 'gray', glyph: 'database', ...(o.disk || {}) }),
    ...(o.extra || {})
  }, { am: ln('app', 'mem', { heads: 'both' }), md: ln('mem', 'disk', { heads: 'both', style: o.mdStyle || 'solid', label: o.mdLabel }), ...(o.links || {}) }, o.f || []);
  const log = (n, label = 'write-ahead log') => ({ log: queue(5, 11, n, { dir: [0, 1], len: 6, kind: 'write', label }) });
  const logLink = { ml: ln('mem', 'log', { gapB: -.2 }) };
  const s1 = mk({ f: [fl('am', { kind: 'write', rate: 1.2 })], extra: { p: P('Two places', ['memory: fast, lost on power cut', 'disk:   slower, survives restarts', '# where should a write go first?'], { icon: 'layers' }) } });
  const s2 = mk({ mem: { dead: true }, mdStyle: 'off', f: [fl('am', { kind: 'fail', rate: 1.2 })], extra: { p: P('Power cut', ['writes acknowledged from memory', '! not yet on disk', '! gone after the restart'], { icon: 'alert' }) } });
  const s3 = mk({ extra: log(6), links: logLink, f: [fl('am', { kind: 'write', rate: 1.2 }), fl('ml', { kind: 'write', rate: 1.2, delay: .4 })] });
  const s4 = mk({ extra: { ...log(8), g: note(9, 14, 'one fsync for many writes', { tone: 'green', icon: 'layers', z: 1 }) }, links: logLink, f: [fl('am', { kind: 'write', rate: 3 }), fl('ml', { kind: 'heavy', rate: .6 })] });
  const s5 = mk({ extra: log(3), links: logLink, mdLabel: 'checkpoint', f: [fl('am', { kind: 'write', rate: 1.2 }), fl('ml', { kind: 'write', rate: 1.2 }), fl('md', { kind: 'heavy', rate: .3 })] });
  const tree = {
    r: box(-7, 18, { scale: .36, color: 'violet', glyph: 'listOrdered', label: '' }),
    b1: box(-10, 21, { scale: .32, color: 'violet', glyph: 'list', label: '' }), b2: box(-5, 22, { scale: .32, color: 'violet', glyph: 'list', label: '' }),
    l1: box(-12, 24, { scale: .28, color: 'white', glyph: 'file', label: '' }), l2: box(-9, 25, { scale: .28, color: 'white', glyph: 'file', label: '' }), l3: box(-6, 26, { scale: .28, color: 'orange', glyph: 'file', label: '' }), l4: box(-3, 27, { scale: .28, color: 'white', glyph: 'file', label: '' })
  };
  const treeLinks = { t1: ln('r', 'b1', { heads: 'none' }), t2: ln('r', 'b2', { heads: 'none' }), t3: ln('b1', 'l1', { heads: 'none' }), t4: ln('b1', 'l2', { heads: 'none' }), t5: ln('b2', 'l3', { heads: 'none' }), t6: ln('b2', 'l4', { heads: 'none' }) };
  const s6 = mk({ diskLabel: 'B-tree pages', extra: { ...tree, ...log(3) }, links: { ...logLink, ...treeLinks, dt: ln('disk', 'r', { heads: 'none', style: 'dashed' }) }, f: [fl('am', { kind: 'write', rate: 1 }), fl('md', { kind: 'slow', rate: .6 })] });
  const s7 = mk({ diskLabel: 'B-tree pages', disk: { heat: .7, tags: [tg('random page writes', 'red', 'alert')] }, mem: { tags: [tg('200,000 writes / s', 'amber', 'trendingUp')] }, extra: { ...log(9) }, links: logLink, f: [fl('am', { kind: 'write', rate: 5 }), fl('md', { kind: 'slow', rate: 2.5 }), fl('am', { kind: 'fail', rate: 1 })] });
  const sst = (o = {}) => ({
    t0: docs(-6, 18, { n: 2, color: 'blue', label: 'newest file' }), t1: docs(-3, 21, { n: 3, color: 'blue' }), t2: docs(0, 24, { n: 4, color: 'blue', label: o.oldLabel || 'oldest file' })
  });
  const s8 = mk({ diskLabel: 'Sorted files', mem: { label: 'Memtable', tags: [tg('sorted in memory', 'green', 'listOrdered')] }, extra: { ...sst(), ...log(5) }, links: logLink, f: [fl('am', { kind: 'write', rate: 4 }), fl('ml', { kind: 'write', rate: 4 }), fl('md', { kind: 'heavy', rate: .4 })] });
  const s9 = mk({ diskLabel: 'Sorted files', mem: { label: 'Memtable', tags: [tg('Bloom filters', 'green', 'filter')] }, extra: { ...sst(), q: note(-10, 12, 'find key 42', { icon: 'search', tone: 'violet', z: 2 }) }, f: [fl('am', { bounce: true, rate: .8 }), fl('md', { bounce: true, kind: 'slow', rate: .5, hold: .5 })] });
  const s10 = mk({ diskLabel: 'Sorted files', mem: { label: 'Memtable' }, extra: { t0: docs(-6, 18, { n: 2, color: 'blue', label: 'merging' }), t1: docs(-3, 21, { n: 2, color: 'blue' }), t2: docs(0, 24, { n: 5, color: 'green', label: 'merged file' }), c: note(4, 26, 'compaction drops old versions', { tone: 'amber', icon: 'refresh', z: 1 }) }, f: [fl('am', { kind: 'write', rate: 2 }), fl('md', { kind: 'heavy', rate: .8 })] });
  const s11 = scene({ p: panel(0, 0, 'B-tree vs LSM-tree', ['              B-tree       LSM-tree', 'writes        random pages  sequential', 'reads         3–4 pages    + check files', 'background    little       compaction', 'good for      read-heavy   write-heavy', '# Postgres, MySQL   · Cassandra, RocksDB'], { dx: -170, dy: -80, icon: 'scale' }) });
  const s12 = scene({
    a: panel(-6, 0, 'Row store', ['[id, name, country, total, …40 cols]', '[id, name, country, total, …]', '! SUM(total) reads every column'], { dx: -170, dy: -90, icon: 'list' }),
    b: panel(6, 0, 'Column store', ['id:      1 2 3 4 5 …', 'total:   9 4 7 1 3 …', 'country: NZ NZ UK …', '+ SUM(total) reads one column'], { dx: 0, dy: -10, icon: 'layers' })
  });
  const s13 = mk({ diskLabel: 'Data files', extra: { ...log(4), p: P('Inside the engine', ['log first, then data: crash safe', 'B-tree: update pages in place', 'LSM: append sorted files, compact', 'columns: fast scans for analytics'], { icon: 'listOrdered' }) }, links: logLink, f: [fl('am', { kind: 'write', rate: 1.5 }), fl('ml', { kind: 'write', rate: 1.5 })] });

  defineLesson('storage-engines', {
    summary: 'Look inside a database: how writes survive crashes, and why B-trees and LSM-trees make opposite trade-offs.',
    minutes: 14, level: 'intermediate',
    metrics: ['crashSafe', 'wps', 'diskPattern', 'lookupCost'],
    legend: [['write', 'write'], ['req', 'read'], 'res', ['heavy', 'flush / batch'], ['slow', 'page read from disk'], 'fail'],
    goals: [['Why databases write a log before anything else', 2], ['How checkpoints keep the log short', 4], ['How B-trees update data in place', 5], ['How LSM-trees turn random writes into sequential ones', 9], ['Why analytics databases store columns, not rows', 11]],
    steps: [
      { s: 'Two places', c: 'setup', t: 'Memory and disk', sc: s1,
        b: ['A database keeps data in two places. Memory is fast but forgets everything on a power cut. Disk is slower but keeps data across restarts.', 'Every design decision in a storage engine balances the two.'],
        m: { crashSafe: '?', wps: '?', diskPattern: '?', lookupCost: '?' } },
      { s: 'Crash', c: 'problem', t: 'A crash loses acknowledged writes', sc: s2,
        b: ['Suppose the database confirms a write as soon as it is in memory and flushes pages to disk later. It is very fast.', 'Then the power fails. Writes the app was told were saved are simply gone.'],
        co: ['warn', 'A confirmed write that disappears is the worst failure a database can have.'],
        ch: ['− Memory contents lost'], m: { crashSafe: 'no', wps: 500000, diskPattern: 'random · whenever', lookupCost: '?' } },
      { s: 'Log first', c: 'solution', t: 'Write to a log first', sc: s3,
        b: ['Before confirming, append the change to a <b>write-ahead log</b> on disk. Appending to the end of a file is the fastest thing a disk can do.', 'After a crash the database replays the log and recovers every confirmed write.'],
        co: ['insight', 'Sequential appends are much faster than updating scattered places on disk. Logs show up everywhere in system design for this reason.'],
        ch: ['+ Write-ahead log'], m: { crashSafe: 'yes', wps: 5000, diskPattern: 'sequential log', lookupCost: '?' } },
      { s: 'How sure?', c: 'tradeoff', t: 'How sure is “saved”?', sc: s4,
        b: ['Each confirmed write needs the log forced to disk with <code>fsync</code>, which takes time. Doing it once per write caps throughput.', '<b>Group commit</b> waits a moment, collects many writes and forces them all with one fsync.'],
        co: ['warn', 'Some settings skip fsync for speed. Know what your database does: “fast” may mean “can lose the last second”.'],
        ch: ['+ Group commit'], m: { crashSafe: 'yes', wps: 40000, diskPattern: 'sequential log', lookupCost: '?' } },
      { s: 'Checkpoint', c: 'technique', t: 'Checkpoints', sc: s5,
        b: ['The log cannot grow forever. Periodically the engine writes the changed pages to their real place on disk, a <b>checkpoint</b>, and then trims the log.', 'Recovery only needs to replay the log since the last checkpoint.'],
        ch: ['+ Periodic checkpoint'], m: { crashSafe: 'yes', wps: 40000, diskPattern: 'log + random pages', lookupCost: '?' } },
      { s: 'B-tree', c: 'insight', t: 'B-trees: update in place', sc: s6,
        b: ['Most relational databases store data in a <b>B-tree</b> of fixed-size pages. Reading a key means walking 3–4 pages from the root.', 'Writing means finding the right page and changing it in place, wherever on disk it happens to be.'],
        m: { crashSafe: 'yes', wps: 40000, diskPattern: 'log + random pages', lookupCost: '3–4 pages' } },
      { s: 'Firehose', c: 'problem', t: 'A firehose of writes', sc: s7,
        b: ['A sensor network sends 200,000 writes a second. Each one updates a random page somewhere on disk.', 'The disk spends its time jumping between pages and the engine keeps up with only 40,000.'],
        ch: ['~ 200,000 writes / s arriving'], m: { crashSafe: 'yes', wps: '40,000 of 200,000', diskPattern: 'log + random pages', lookupCost: '3–4 pages' } },
      { s: 'LSM-tree', c: 'solution', t: 'LSM-trees: never update in place', sc: s8,
        b: ['An <b>LSM-tree</b> collects writes in a sorted in-memory table (protected by the log). When it fills up, it is written out as a new sorted file in one sequential pass.', 'Disk writes are now all sequential, and the engine keeps up with the firehose.'],
        co: ['tip', 'Cassandra, RocksDB and many time-series stores are built this way.'],
        ch: ['+ Memtable', '+ Sorted files on disk'], m: { crashSafe: 'yes', wps: 200000, diskPattern: 'all sequential', lookupCost: '?' } },
      { s: 'Find a key', c: 'problem', t: 'Reads have to search several files', sc: s9,
        b: ['A key might be in the memtable or in any of the files. A read checks the newest first and works backwards until it finds it.', 'Each file keeps a small <b>Bloom filter</b> that says “definitely not here”, so most files are skipped without a disk read.'],
        co: ['insight', 'LSM-trees make writes cheap by making reads do a little more work.'],
        ch: ['+ Bloom filter per file'], m: { crashSafe: 'yes', wps: 200000, diskPattern: 'all sequential', lookupCost: '1–2 files' } },
      { s: 'Compaction', c: 'technique', t: 'Compaction', sc: s10,
        b: ['Files keep piling up, and old versions of updated keys waste space. In the background, the engine merges files into bigger ones and drops outdated values: <b>compaction</b>.', 'Fewer files means faster reads.'],
        co: ['warn', 'Compaction uses disk bandwidth too. If it falls behind, reads slow down and disk usage balloons.'],
        ch: ['+ Background compaction'], m: { crashSafe: 'yes', wps: 200000, diskPattern: 'all sequential', lookupCost: '1–2 files' } },
      { s: 'Choosing', c: 'tradeoff', t: 'B-tree or LSM-tree?', sc: s11,
        b: ['B-trees give predictable, fast reads and suit read-heavy workloads with moderate writes. LSM-trees absorb huge write rates at the cost of more complex reads and background work.', 'Neither is better; they fit different traffic.'],
        m: { crashSafe: 'yes', wps: 200000, diskPattern: 'all sequential', lookupCost: '1–2 files' } },
      { s: 'Columns', c: 'insight', t: 'Rows or columns', sc: s12,
        b: ['Both engines above store whole rows together, ideal for fetching one record. Analytics asks different questions, like the total of one column across millions of rows.', 'A <b>column store</b> keeps each column together, so that query reads only the column it needs, and compresses it well.'],
        co: ['tip', 'Data warehouses use column storage. Keep transactional data in a row store and copy it into a column store for reports.'],
        m: { crashSafe: 'yes', wps: 200000, diskPattern: 'all sequential', lookupCost: 'scan: 1 of 40 columns' } },
      { s: 'Recap', c: 'recap', t: 'Storage engines in short', sc: s13,
        b: ['<ul class="takeaways"><li>A write-ahead log makes confirmed writes survive crashes.</li><li>Group commit and checkpoints keep the log fast and short.</li><li>B-trees update pages in place: great reads, random writes.</li><li>LSM-trees append sorted files: huge write rates, compaction needed.</li><li>Column stores make analytic scans cheap.</li></ul>'],
        co: ['next', 'Next: replication, keeping copies of the data on several machines.'],
        m: { crashSafe: 'yes', wps: 40000, diskPattern: 'log + random pages', lookupCost: '3–4 pages' } }
    ]
  });
})();

// ---------- Replication ----------
(() => {
  const mk = (o = {}) => scene({
    users: crowd(0, 0, 10, 'Users'),
    app: box(0, 8, { color: 'blue', label: 'App' }),
    lead: dbx(0, 17, { label: 'Leader', color: o.leadColor || 'violet', ...(o.lead || {}) }),
    ...(o.reps ? {
      r1: dbx(7, 15, { label: 'Replica 1', color: 'teal', scale: .8, ...(o.r1 || {}) }),
      r2: dbx(9, 21, { label: 'Replica 2', color: 'teal', scale: .8, ...(o.r2 || {}) })
    } : {}),
    ...(o.extra || {})
  }, {
    ua: ln('users', 'app', { heads: 'both' }), al: ln('app', 'lead', { heads: 'both' }),
    ...(o.reps ? { lr1: ln('lead', 'r1', { style: 'dashed', label: o.lagLabel }), lr2: ln('lead', 'r2', { style: 'dashed' }) } : {}),
    ...(o.reads ? { ar1: ln('app', 'r1', { heads: 'both' }), ar2: ln('app', 'r2', { heads: 'both' }) } : {}),
    ...(o.links || {})
  }, o.f);
  const repl = [fl('lr1', { kind: 'write', rate: .6 }), fl('lr2', { kind: 'write', rate: .6 })];
  const s1 = mk({ lead: { cpu: .9, heat: .5, label: 'Database' }, f: [fl('ua al', { bounce: true, rate: 3 }), fl('al', { kind: 'write', rate: .5 })] });
  const s2 = mk({ reps: true, lead: { cpu: .9, heat: .5 }, f: [fl('ua al', { bounce: true, rate: 3 }), ...repl] });
  const s3 = mk({ reps: true, reads: true, lead: { cpu: .3 }, r1: { cpu: .3 }, r2: { cpu: .3 }, f: [fl('al', { kind: 'write', rate: .6 }), fl('ar1', { bounce: true, rate: 1.2 }), fl('ar2', { bounce: true, rate: 1.2 }), ...repl] });
  const s4 = mk({ reps: true, reads: true, lagLabel: '2 s behind', r1: { tags: [tg('old profile', 'amber', 'clock')] }, extra: { alice: laptop(-7, 4, 'Alice') }, links: { aa: ln('alice', 'app', { heads: 'both' }) },
    f: [fl('aa al', { kind: 'write', rate: .4 }), fl('lr1', { kind: 'write', rate: .3, speed: .3 }), fl('aa ar1', { kind: 'mine', bounce: true, rate: .4, delay: 1 })] });
  const s5 = mk({ reps: true, reads: true, lagLabel: '2 s behind', extra: { alice: laptop(-7, 4, 'Alice', { tags: [tg('just wrote → read leader', 'green', 'user')] }) }, links: { aa: ln('alice', 'app', { heads: 'both' }) },
    f: [fl('aa al', { kind: 'mine', bounce: true, rate: .6 }), fl('ar1', { bounce: true, rate: 1 }), fl('ar2', { bounce: true, rate: 1 }), ...repl] });
  const s6 = mk({ reps: true, reads: true, lead: { dead: true }, f: [fl('al', { kind: 'fail', rate: 1 }), fl('ar1', { bounce: true, rate: 1 }), fl('ar2', { bounce: true, rate: 1 })] });
  const s7 = mk({ reps: true, reads: true, lead: { dead: true, label: 'old leader' }, r1: { label: 'New leader', color: 'violet', tags: [tg('promoted', 'green', 'flag')] }, links: { al: ln('app', 'r1', { heads: 'both' }), ar1: ln('app', 'r2', { heads: 'both' }), lr1: ln('r1', 'r2', { style: 'dashed' }), lr2: null, ar2: null },
    f: [fl('al', { kind: 'write', rate: .7 }), fl('ar1', { bounce: true, rate: 1 }), fl('lr1', { kind: 'write', rate: .6 })] });
  const s8 = mk({ reps: true, reads: true, r2: { label: 'Analytics replica', color: 'orange', heat: .5, tags: [tg('reports only', 'amber', 'trendingUp')] }, extra: { an: laptop(14, 22, 'Analyst', { labelIcon: 'trendingUp' }) }, links: { ar2: null, an: ln('an', 'r2', { heads: 'both' }) },
    f: [fl('al', { kind: 'write', rate: .6 }), fl('ar1', { bounce: true, rate: 1.4 }), fl('an', { bounce: true, kind: 'heavy', rate: .4, hold: 1.2 }), ...repl] });
  const s9 = mk({ reps: true, reads: true, lead: { tags: [tg('DELETE FROM orders', 'red', 'alert')] }, r1: { tags: [tg('deleted too', 'red', 'x')] }, r2: { tags: [tg('deleted too', 'red', 'x')] },
    extra: { snap: docs(-7, 20, { n: 4, color: 'green', glyph: 'clock', label: 'Snapshot 03:00 + log' }) }, links: { sn: ln('lead', 'snap', { style: 'dashed', label: 'restore to 14:02' }) },
    f: [fl('al', { kind: 'kill', rate: .6 }), fl('lr1', { kind: 'kill', rate: .6 }), fl('lr2', { kind: 'kill', rate: .6 })] });
  const s10 = scene({ p: panel(0, 0, 'Replication styles', ['single leader   one writer, many readers', 'multi-leader    a writer per region', '                ! must merge conflicts', 'leaderless     write to several, read', '                from several (quorums)', '# sync = safer, async = faster'], { dx: -170, dy: -80, icon: 'layers' }) });
  const s11 = ext(s3, { e: { p: panel(14, 12, 'Replication', ['replicas add read capacity', 'lag: read your own writes', 'failover: promote a replica', 'a replica is not a backup'], { dx: 20, dy: -50, icon: 'layers' }) } });

  defineLesson('replication', {
    summary: 'Keep copies of your database on several machines to serve more reads and survive failures, and deal with copies that lag behind.',
    minutes: 12, level: 'beginner',
    metrics: ['dbLoad', 'reads', 'lag', 'writes'],
    legend: ['req', 'res', ['write', 'write / replication'], ['mine', 'Alice’s read'], ['heavy', 'report query'], 'fail'],
    goals: [['How a leader streams changes to replicas', 1], ['How read replicas multiply read capacity', 2], ['How to read your own writes despite lag', 4], ['How failover promotes a replica', 6], ['Why replication is not a backup', 8]],
    steps: [
      { s: 'One DB', c: 'setup', t: 'One database does everything', sc: s1,
        b: ['All reads and writes go to a single database. Most traffic is reads, and the machine sits at 90% CPU.', 'If it dies, the whole app stops.'],
        m: { dbLoad: 90, reads: '1×', lag: '—', writes: 'ok' } },
      { s: 'Copies', c: 'technique', t: 'Stream changes to copies', sc: s2,
        b: ['Keep one database as the <b>leader</b>, the only one that accepts writes. It streams every change from its log to <b>replicas</b>, which apply them in the same order.', 'The replicas become near-identical copies.'],
        ch: ['+ Replica 1', '+ Replica 2', '+ Change stream from the leader'], m: { dbLoad: 90, reads: '1×', lag: '0 s', writes: 'ok' } },
      { s: 'Read replicas', c: 'solution', t: 'Send reads to replicas', sc: s3,
        b: ['Writes still go to the leader, but reads can go to any replica. Read capacity now grows with the number of replicas.', 'The leader drops to 30% busy.'],
        co: ['tip', 'This works because most apps read far more than they write.'],
        ch: ['~ Reads go to replicas'], m: { dbLoad: 30, reads: '2×', lag: '0 s', writes: 'ok' } },
      { s: 'Lag', c: 'problem', t: 'Replicas lag behind', sc: s4,
        b: ['Replication is usually <b>asynchronous</b>: the leader confirms a write before replicas have it. Under load a replica can be a couple of seconds behind.', 'Alice updates her profile, reloads, the read lands on a lagging replica and her change seems to have vanished.'],
        co: ['warn', 'Users do not care about replicas. They care that what they just saved is there.'],
        ch: ['~ Replica 1 is 2 s behind'], m: { dbLoad: 30, reads: '2×', lag: '2 s', writes: 'ok' } },
      { s: 'Read your writes', c: 'solution', t: 'Read your own writes', sc: s5,
        b: ['For a short time after a user writes, send that user’s reads to the leader. Everyone else keeps reading from replicas.', 'Alice always sees her own changes; the replicas still carry most reads.'],
        co: ['tip', 'Another option: remember the log position of the user’s last write and only read from replicas that have reached it.'],
        ch: ['+ Recent writers read from the leader'], m: { dbLoad: 32, reads: '2×', lag: '2 s', writes: 'ok' } },
      { s: 'Leader dies', c: 'problem', t: 'The leader fails', sc: s6,
        b: ['The leader’s machine crashes. Replicas can still serve reads, but nobody accepts writes.', 'Sign-ups, orders and updates all fail.'],
        ch: ['− Leader down'], m: { dbLoad: 0, reads: '2×', lag: '—', writes: 'failing' } },
      { s: 'Failover', c: 'solution', t: 'Promote a replica', sc: s7,
        b: ['<b>Failover</b> promotes the most up-to-date replica to be the new leader. The app and remaining replicas are pointed at it.', 'Writes resume after a short pause.'],
        co: ['warn', 'With async replication, writes the old leader confirmed but never sent are lost. And if the old leader comes back thinking it is still in charge, you get two leaders. The consensus lesson covers this.'],
        ch: ['~ Replica 1 promoted to leader'], m: { dbLoad: 30, reads: '1×', lag: '0 s', writes: 'ok' } },
      { s: 'Reports', c: 'problem', t: 'Heavy reports', sc: s8,
        b: ['Analysts run reports that scan millions of rows. On a normal replica they compete with user traffic and slow everyone down.', 'Give them their own replica, used only for reporting.'],
        co: ['tip', 'For serious analytics, copy data into a separate warehouse built for big scans.'],
        ch: ['+ Analytics replica'], m: { dbLoad: 30, reads: '2×', lag: '0 s', writes: 'ok' } },
      { s: 'Not a backup', c: 'problem', t: 'A replica is not a backup', sc: s9,
        b: ['Someone runs a <code>DELETE</code> without a <code>WHERE</code>. The leader deletes every order, and replication faithfully deletes them everywhere within a second.', 'Only a backup, a snapshot plus the change log since, can take you back to 14:02, just before the mistake.'],
        co: ['warn', 'Replication protects against machines failing, not against people or bugs. Test restoring backups regularly.'],
        ch: ['+ Nightly snapshot + continuous log'], m: { dbLoad: 30, reads: '2×', lag: '0 s', writes: 'ok' } },
      { s: 'Styles', c: 'insight', t: 'Other ways to replicate', sc: s10,
        b: ['Single-leader is the most common. <b>Multi-leader</b> lets each region accept writes, but conflicting edits must be merged. <b>Leaderless</b> systems write to several nodes and read from several, relying on overlap.', 'Replication can also be synchronous for safety or asynchronous for speed.'],
        m: { dbLoad: 30, reads: '2×', lag: '0 s', writes: 'ok' } },
      { s: 'Recap', c: 'recap', t: 'Replication in short', sc: s11,
        b: ['<ul class="takeaways"><li>One leader takes writes and streams them to replicas.</li><li>Replicas multiply read capacity.</li><li>Async replicas lag: route a user’s reads to see their own writes.</li><li>Failover promotes a replica when the leader dies.</li><li>Keep real backups; replicas copy mistakes too.</li></ul>'],
        co: ['next', 'Next: sharding, for when even writes are too much for one machine.'],
        m: { dbLoad: 30, reads: '2×', lag: '0 s', writes: 'ok' } }
    ]
  });
})();

// ---------- Sharding ----------
(() => {
  const app = box(0, 0, { color: 'blue', label: 'App', scale: .9 });
  const shardRow = (n, mk) => { const o = {}; for (let i = 0; i < n; i++) o['d' + i] = dbx((i - (n - 1) / 2) * 4.6, 11 + i * .3, { scale: .72, label: 'Shard ' + (i + 1), labelBelow: true, ...(mk ? mk(i) : {}) }); return o; };
  const mk = (n, o = {}) => {
    const ents = { app, ...shardRow(n, o.each), ...(o.extra || {}) };
    const links = {}; for (let i = 0; i < n; i++) links['l' + i] = ln('app', 'd' + i, { heads: 'end', ...(o.link ? o.link(i) : {}) });
    const flows = o.f || Array.from({ length: n }, (_, i) => fl('l' + i, { kind: 'write', rate: o.rates ? o.rates[i] : .8 }));
    return scene(ents, links, flows);
  };
  const s1 = scene({ app, db: dbx(0, 11, { label: 'Database · 20 TB', heat: .8, cpu: .98, tags: [tg('40,000 writes / s', 'red', 'alert')] }) }, { l: ln('app', 'db') }, [fl('l', { kind: 'write', rate: 4 }), fl('l', { kind: 'fail', rate: .8 })]);
  const ranges = ['A–F', 'G–L', 'M–R', 'S–Z'];
  const s2 = mk(4, { each: i => ({ tags: [tg('users ' + ranges[i], 'violet')] }) });
  const s3 = mk(4, { each: i => ({ tags: [tg(['new users', '', '', ''][i] || 'quiet', i === 3 ? 'red' : 'gray')], heat: i === 3 ? .7 : 0, cpu: [.12, .05, .05, .95][i] }), rates: [.3, .2, .2, 3],
    extra: { n: note(-9, 6, 'shard by sign-up date', { tone: 'amber', icon: 'clock', z: 2 }) } });
  const s4 = mk(4, { each: () => ({ cpu: .25, tags: [tg('hash(user) % 4', 'green', 'hash')] }), rates: [.9, .9, .9, .9] });
  const s5 = mk(4, { each: i => i === 2 ? { cpu: .7, heat: .6, tags: [tg('celebrity’s followers', 'red', 'users')] } : { cpu: .2 }, rates: [.6, .6, 3, .6] });
  const s6 = mk(4, { each: () => ({ cpu: .27, tags: [tg('key = celeb + bucket', 'green', 'split')] }), rates: [.9, .9, 1, .9] });
  const s7 = mk(4, { each: i => ({ cpu: .25 }), f: [0, 1, 2, 3].map(i => fl('l' + i, { bounce: true, rate: .5, delay: .2 * i })),
    extra: { q: note(-9, 6, 'orders for all users in NZ?', { tone: 'amber', icon: 'search', z: 2 }), m: note(9, 4, 'ask every shard, merge', { tone: 'violet', icon: 'split', z: 2 }) } });
  const s8 = mk(5, { each: i => i === 4 ? { color: 'green', tags: [tg('new', 'green', 'plus')] } : { tags: [tg('moving keys…', 'amber', 'refresh')] }, f: [...[0, 1, 2, 3].map(i => fl('l' + i, { kind: 'write', rate: .6 })), fl('l4', { kind: 'write', rate: .6 })],
    extra: { warn: note(-10, 6, 'hash % 5 ≠ hash % 4 → ~80% of keys move', { tone: 'red', icon: 'alert', z: 2 }) } });
  const s9 = mk(4, { each: () => ({ cpu: .25 }), rates: [.9, .9, .9, .9], extra: { p: panel(9, 14, 'Sharding', ['split data by a shard key', 'hash keys to spread load', 'split very hot keys', 'avoid queries across shards', 'plan how to add shards'], { dx: 40, dy: -40, icon: 'layers' }) } });

  defineLesson('sharding', {
    summary: 'When one database cannot hold all the data or take all the writes, split the data across several machines.',
    minutes: 11, level: 'intermediate',
    metrics: ['shards', 'perShard', 'hottest', 'size'],
    legend: [['write', 'write'], 'req', 'res'],
    goals: [['Why replication alone cannot scale writes', 0], ['How hashing spreads data evenly', 3], ['How to deal with one extremely hot key', 4], ['Why cross-shard queries are expensive', 6], ['Why adding a shard is harder than it looks', 7]],
    steps: [
      { s: 'Too big', c: 'problem', t: 'Too much for one machine', sc: s1,
        b: ['The database now holds 20 TB and takes 40,000 writes a second. Replicas help reads, but every write still goes to the one leader.', 'It is out of disk, memory and write capacity.'],
        m: { shards: 1, perShard: 40000, hottest: 100, size: '20 TB' } },
      { s: 'Split by range', c: 'technique', t: 'Split the data', sc: s2,
        b: ['<b>Sharding</b> splits the data into pieces, each on its own database. Here users A–F go to shard 1, G–L to shard 2, and so on.', 'Each shard holds a quarter of the data and takes a quarter of the writes.'],
        co: ['tip', 'The field used to decide where a row lives is the <b>shard key</b>. Choosing it is the most important sharding decision.'],
        ch: ['+ 4 shards by name range'], m: { shards: 4, perShard: 10000, hottest: 25, size: '5 TB' } },
      { s: 'Hot spot', c: 'problem', t: 'One shard gets all the traffic', sc: s3,
        b: ['Suppose the key were sign-up date instead. All new users, and all their activity, land on the newest shard while old shards sit quiet.', 'Ranges on anything that increases over time create a hot spot.'],
        ch: ['~ Shard key: sign-up date'], m: { shards: 4, perShard: 'uneven', hottest: 78, size: '5 TB' } },
      { s: 'Hash it', c: 'solution', t: 'Hash the key', sc: s4,
        b: ['Run the user id through a hash function and use the result to pick a shard. Hashes look random, so neighbouring ids scatter across all shards.', 'Writes spread evenly again.'],
        co: ['tip', 'The cost: range queries like “users who signed up today” must now ask every shard.'],
        ch: ['~ Shard = hash(user_id) % 4'], m: { shards: 4, perShard: 10000, hottest: 25, size: '5 TB' } },
      { s: 'Celebrity', c: 'problem', t: 'One very popular key', sc: s5,
        b: ['Hashing spreads keys, but a single key cannot be split. When a celebrity posts, millions of likes hit their row on one shard.', 'That shard runs hot no matter how good the hash is.'],
        m: { shards: 4, perShard: 10000, hottest: 70, size: '5 TB' } },
      { s: 'Split key', c: 'solution', t: 'Split the hot key', sc: s6,
        b: ['Give the hot item several keys, such as <code>celeb#1</code> to <code>celeb#8</code>, chosen at random on each write. They land on different shards.', 'Reading the total means adding up the pieces, a small price for one special key.'],
        ch: ['+ Hot key split into 8 sub-keys'], m: { shards: 4, perShard: 10000, hottest: 27, size: '5 TB' } },
      { s: 'Cross-shard', c: 'tradeoff', t: 'Queries across shards', sc: s7,
        b: ['Any query that does not include the shard key must go to every shard and merge the answers. Joins and transactions across shards are slow or unavailable.', 'Design so that most requests touch one shard.'],
        co: ['insight', 'Keep data that is used together on the same shard, for example a user and all their orders.'],
        m: { shards: 4, perShard: 10000, hottest: 25, size: '5 TB' } },
      { s: 'Add a shard', c: 'problem', t: 'Adding a fifth shard', sc: s8,
        b: ['Growth means adding shard 5. But <code>hash % 5</code> gives a different answer from <code>hash % 4</code> for about 80% of keys.', 'Almost all the data has to move, a huge and risky migration.'],
        co: ['next', 'Consistent hashing, the next lesson, makes this move about 20% instead.'],
        ch: ['+ Shard 5', '~ About 80% of keys must move'], m: { shards: 5, perShard: 8000, hottest: 20, size: '4 TB' } },
      { s: 'Recap', c: 'recap', t: 'Sharding in short', sc: s9,
        b: ['<ul class="takeaways"><li>Sharding splits data and writes across machines.</li><li>The shard key decides everything; avoid ever-increasing ranges.</li><li>Hashing spreads load; split rare very hot keys further.</li><li>Keep related data together to avoid cross-shard queries.</li><li>Plan for adding shards from the start.</li></ul>'],
        m: { shards: 4, perShard: 10000, hottest: 25, size: '5 TB' } }
    ]
  });
})();

// ---------- Consistent Hashing ----------
(() => {
  const C = ['blue', 'orange', 'green', 'violet', 'pink'];
  const keysAt = (owner) => [15, 40, 70, 100, 130, 160, 200, 230, 260, 300, 330, 350].map(a => ({ a, color: owner(a) }));
  const own = (nodes) => a => { const s = nodes.slice().sort((x, y) => x.a - y.a); const n = s.find(x => x.a >= a) || s[0]; return n.color; };
  const R = (nodes, o = {}) => scene({
    ring: ring(0, 0, { r: 6.5, nodes, keys: o.keys === false ? [] : keysAt(own(nodes.filter(n => !n.dead))), label: o.label, center: o.center }),
    ...(o.extra || {})
  });
  const four = [{ a: 45, label: 'A', color: 'blue' }, { a: 135, label: 'B', color: 'orange' }, { a: 225, label: 'C', color: 'green' }, { a: 315, label: 'D', color: 'violet' }];
  const five = [...four, { a: 180, label: 'E', color: 'pink' }];
  const s1 = scene({
    app: box(-8, 0, { color: 'blue', label: 'App', scale: .8 }),
    ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['n' + i, box(i * 3.6 - 3, 9 + i * .4, { scale: .55, color: C[i], label: 'ABCDE'[i], tags: i === 4 ? [tg('new', 'green')] : [tg('keys moving', 'red', 'refresh')] })]))
  }, Object.fromEntries([0, 1, 2, 3].map(i => ['m' + i, ln('n' + i, 'n' + (i + 1), { style: 'dashed', tone: 'amber' })])), [0, 1, 2, 3].map(i => fl('m' + i, { kind: 'write', rate: .8 })));
  s1.entities.p = panel(6, 4, 'hash % N', ['key 1234 % 4 = 2  →  server C', 'key 1234 % 5 = 4  →  server E', '! most keys change server'], { dx: 150, dy: -40, icon: 'hash' });
  const s2 = R(four, { keys: false, center: '0 … 2³²' });
  const s3 = R(four, { center: 'walk clockwise' });
  const s4 = R(five, { center: 'only B’s arc moves' });
  const s5 = R(four.map(n => n.label === 'B' ? { ...n, dead: true } : n), { center: 'B’s keys → C' });
  const s6 = R([{ a: 20, label: 'A', color: 'blue' }, { a: 60, label: 'B', color: 'orange' }, { a: 95, label: 'C', color: 'green' }, { a: 300, label: 'D', color: 'violet' }], { center: 'D owns 57%' });
  const vn = []; ['A', 'B', 'C', 'D'].forEach((l, i) => [0, 1, 2].forEach(k => vn.push({ a: (i * 30 + k * 120 + 15) % 360, label: l, color: C[i], small: true })));
  const s7 = R(vn, { center: '3 points per server' });
  const s8 = R(four, { center: 'copies on next 2', extra: { r: note(0, 0, 'key → owner + next 2 servers', { tone: 'violet', icon: 'layers', z: 0, dy: 140 }) } });
  const vn5 = []; ['A', 'B', 'C', 'D', 'E'].forEach((l, i) => [0, 1, 2].forEach(k => vn5.push({ a: (i * 24 + k * 120 + 10) % 360, label: l, color: C[i], small: true })));
  const s9 = R(vn5, { center: 'cache fleet', label: 'add E: ~20% of keys move' });
  const s10 = R(vn5, { center: 'hash ring', extra: { p: panel(8, 0, 'Consistent hashing', ['servers and keys on one ring', 'a key belongs to the next server', 'add/remove moves ~1/N of keys', 'virtual nodes even out shares', 'copies on the next servers'], { dx: 60, dy: -60, icon: 'refresh' }) } });

  defineLesson('consistent-hashing', {
    summary: 'Place servers and keys on a ring so that adding or removing a server moves only a small share of the data.',
    minutes: 10, level: 'intermediate',
    metrics: ['nodes', 'moved', 'maxShare'],
    legend: ['req', ['write', 'moving data / copies']],
    goals: [['Why hash % N reshuffles almost everything', 0], ['How the ring assigns keys to servers', 2], ['Why adding a server only moves a small share', 4], ['How virtual nodes balance the load', 6], ['Where consistent hashing is used', 7]],
    steps: [
      { s: 'The problem', c: 'problem', t: 'Modulo moves almost everything', sc: s1,
        b: ['With <code>hash(key) % N</code>, the server for each key depends on N. Go from 4 servers to 5 and about 80% of keys get a different answer.', 'For a cache that means a sudden wave of misses; for a database, a huge data migration.'],
        m: { nodes: 4, moved: '80%', maxShare: 25 } },
      { s: 'The ring', c: 'technique', t: 'Put servers on a ring', sc: s2,
        b: ['Imagine every possible hash value arranged around a circle. Hash each server’s name to get its position on the circle.', 'The ring does not change when servers come and go; only the points on it do.'],
        ch: ['+ Hash ring', '+ Servers A–D placed by hash'], m: { nodes: 4, moved: '—', maxShare: '—' } },
      { s: 'Keys', c: 'technique', t: 'A key belongs to the next server', sc: s3,
        b: ['To find a key’s server, hash the key and walk clockwise until you meet a server. Each server owns the arc just before it.', 'The coloured arcs show which keys each server holds.'],
        m: { nodes: 4, moved: '—', maxShare: 25 } },
      { s: 'Add a server', c: 'solution', t: 'Adding a server', sc: s4,
        b: ['Add server E. It lands somewhere on the ring and takes over only the keys between its predecessor and itself.', 'Every other key stays where it was: roughly 1/5 of the data moves instead of 4/5.'],
        co: ['insight', 'Only the neighbour of the new server is affected. That locality is the whole idea.'],
        ch: ['+ Server E', '~ Only one arc changes owner'], m: { nodes: 5, moved: '20%', maxShare: 25 } },
      { s: 'Remove one', c: 'solution', t: 'Removing a server', sc: s5,
        b: ['If server B fails, its keys simply fall to the next server clockwise, C.', 'Only B’s share moves; A and D are untouched.'],
        ch: ['− Server B', '~ B’s keys move to C'], m: { nodes: 3, moved: '25%', maxShare: 50 } },
      { s: 'Uneven', c: 'problem', t: 'Uneven arcs', sc: s6,
        b: ['With only a few random points, arcs come out very uneven. Here D happens to own more than half the ring.', 'And when a server leaves, all its load lands on a single neighbour.'],
        m: { nodes: 4, moved: '—', maxShare: 57 } },
      { s: 'Virtual nodes', c: 'solution', t: 'Virtual nodes', sc: s7,
        b: ['Give each server many points on the ring, for example by hashing <code>A#1</code>, <code>A#2</code>, <code>A#3</code>. With many small arcs, each server’s total share evens out.', 'A leaving server’s keys now scatter across all the others.'],
        co: ['tip', 'Bigger machines can get more virtual nodes, and so a bigger share.'],
        ch: ['+ 3 virtual nodes per server'], m: { nodes: 4, moved: '—', maxShare: 27 } },
      { s: 'Replicas', c: 'technique', t: 'Copies on the next servers', sc: s8,
        b: ['To keep three copies, store each key on its owner and the next two distinct servers clockwise.', 'If one dies, the copies are already in the right places.'],
        co: ['tip', 'Dynamo-style databases such as Cassandra use exactly this layout.'],
        ch: ['+ 3 copies per key'], m: { nodes: 4, moved: '—', maxShare: 27 } },
      { s: 'Cache fleet', c: 'insight', t: 'Scaling a cache fleet', sc: s9,
        b: ['Caches benefit most. Adding a fifth cache server with modulo hashing would empty most of the cache at once. With a ring, about 20% of keys move and the hit rate barely dips.', 'Load balancers use the same trick to keep users on the same backend.'],
        ch: ['+ Cache server E'], m: { nodes: 5, moved: '20%', maxShare: 21 } },
      { s: 'Recap', c: 'recap', t: 'Consistent hashing in short', sc: s10,
        b: ['<ul class="takeaways"><li>Modulo hashing reshuffles nearly all keys when N changes.</li><li>On a ring, a key belongs to the next server clockwise.</li><li>Adding or removing a server moves about 1/N of keys.</li><li>Virtual nodes balance shares and spread failures.</li><li>Replicas go on the next servers around the ring.</li></ul>'],
        co: ['next', 'Next: generating unique ids when there is no single database to count for you.'],
        m: { nodes: 5, moved: '20%', maxShare: 21 } }
    ]
  });
})();
