// ==========================================
// CHAPTER 8 — SHIPPING
// ==========================================

// ---------- Testing ----------
(() => {
  const dev = laptop(-8, 0, 'Developer');
  const pyr = (o = {}) => {
    const e = { dev };
    const layers = [['unit', 'Unit tests', 'green', 2.6, .9, '2,000 · seconds'], ['int', 'Integration', 'yellow', 2, .9, '200 · minutes'], ['e2e', 'End-to-end', 'red', 1.3, .9, '20 · slow']];
    let z = 0;
    layers.forEach(([id, label, color, w, h, sub], i) => {
      if (o.only && !o.only.includes(id)) return;
      e[id] = box(4, 8 - i * .01, { color, glyph: id === 'unit' ? 'flask' : id === 'int' ? 'layers' : 'globe', label, w, h: 1.5, z, ...((o.each || {})[id] || {}) });
      z += 1.5;
    });
    Object.assign(e, o.extra || {});
    const l = { d: ln('dev', o.only ? o.only[0] : 'unit', { label: o.label }) , ...(o.links || {}) };
    return scene(e, l, o.f || [fl('d', { kind: 'req', rate: 1.2 })]);
  };
  const prodS = (o = {}) => scene({ dev, app: box(4, 8, { color: 'blue', label: 'Production', ...(o.app || {}) }), users: crowd(4, 17, 12, 'Users'), ...(o.extra || {}) },
    { da: ln('dev', 'app', { label: o.label }), au: ln('app', 'users', { heads: 'both' }) }, o.f || [fl('da', { kind: 'heavy', rate: .4 }), fl('au', { bounce: true, rate: 1.2 })]);
  const s1 = prodS({ label: 'manual check, then deploy', app: { tags: [tg('discount bug: −€30,000', 'red', 'bug')] }, f: [fl('da', { kind: 'heavy', rate: .4 }), fl('au', { bounce: true, back: 'fail', rate: 1.2 })] });
  const s2 = pyr({ only: ['unit'], label: 'runs in 4 s', extra: { p: panel(12, 2, 'Unit test', ['price(100, code="SAVE10")', '  expect 90', 'price(100, code="SAVE10") twice', '  expect 90, not 81', '+ fast, exact, pinpoints the bug'], { dx: 40, dy: -60, icon: 'flask' }) } });
  const s3 = pyr({ only: ['unit'], extra: { db: dbx(12, 14, { label: 'Real database', labelBelow: true, scale: .75 }), n: note(12, 8, 'all unit tests pass…', { tone: 'amber', icon: 'alert', z: 2 }), p: panel(14, 2, 'Yet it breaks', ['! SQL query has a typo', '! column renamed in a migration', '! tests used a fake database'], { dx: 40, dy: -60, icon: 'alert' }) } });
  const s4 = pyr({ only: ['unit', 'int'], extra: { db: dbx(12, 14, { label: 'Test database', labelBelow: true, scale: .75 }) }, links: { idb: ln('int', 'db', { heads: 'both' }) }, f: [fl('d', { rate: 1 }), fl('idb', { bounce: true, rate: .6 })] });
  const s5 = pyr({ extra: { br: box(12, 14, { scale: .6, color: 'gray', glyph: 'globe', label: 'Browser bot' }) }, links: { eb: ln('e2e', 'br', { heads: 'both', label: 'sign up → buy → receipt' }) }, f: [fl('d', { rate: 1 }), fl('eb', { bounce: true, rate: .3, kind: 'slow' })] });
  const s6 = pyr({ extra: { p: panel(12, 2, 'The test pyramid', ['many fast unit tests at the base', 'fewer integration tests', 'a handful of end-to-end tests', '+ fast feedback, broad safety', '! an upside-down pyramid is slow'], { dx: 40, dy: -60, icon: 'layers' }) } });
  const s7 = pyr({ each: { e2e: { color: 'red', heat: .4, tags: [tg('fails 1 run in 10, randomly', 'red', 'alert')] } }, extra: { p: panel(12, 2, 'Flaky tests', ['! timing, shared data, network', '! people learn to ignore red', '+ fix or delete quickly', '+ wait for conditions, not sleeps'], { dx: 40, dy: -60, icon: 'bug' }) } });
  const s8 = scene({ dev, ord: box(0, 8, { color: 'blue', glyph: 'cart', label: 'Orders' }), pay: box(10, 11, { color: 'pink', glyph: 'creditCard', label: 'Payments' }), c: docs(3, 17, { n: 2, label: 'Contract' }) },
    { op: ln('ord', 'pay', { heads: 'both', label: 'expects { amount, currency }' }), oc: ln('ord', 'c', { style: 'dashed' }), pc: ln('pay', 'c', { style: 'dashed' }) }, [fl('op', { bounce: true, rate: .6 })]);
  s8.entities.p = panel(14, 2, 'Contract tests', ['caller records what it expects', 'provider checks it still delivers it', '+ catch breaking changes', '  without the whole system running'], { dx: 40, dy: -60, icon: 'fileText' });
  const s9 = pyr({ extra: { p: panel(12, 2, 'Tests that matter', ['test behaviour, not internals', 'edge cases: empty, huge, twice', 'every fixed bug gets a test', '! 100% coverage ≠ no bugs'], { dx: 40, dy: -60, icon: 'circleCheck' }) } });
  const s10 = prodS({ label: 'tests passed', app: { tags: [tg('canary + metrics watch', 'green', 'activity')] }, extra: { p: panel(12, 2, 'Testing in production', ['some bugs appear only with real', 'traffic, data and scale', '+ canary releases', '+ feature flags', '+ monitoring and synthetic checks'], { dx: 40, dy: -60, icon: 'activity' }) } });
  const s11 = ext(s6, { e: { p: panel(12, 2, 'Testing', ['unit tests: fast and many', 'integration: real parts together', 'a few end-to-end journeys', 'contract tests between services', 'fix flaky tests at once', 'keep watching in production'], { dx: 40, dy: -60, icon: 'flask' }) } });

  defineLesson('testing', {
    summary: 'Catch bugs automatically before users do, with a balanced mix of fast and realistic tests.',
    minutes: 11, level: 'beginner',
    metrics: ['feedback', 'covers', 'escaped'],
    legend: ['req', 'res', ['slow', 'slow test'], ['heavy', 'deploy'], 'fail'],
    goals: [['Why manual checking does not scale', 0], ['What unit, integration and end-to-end tests catch', 1], ['How the test pyramid balances speed and confidence', 5], ['How to handle flaky tests', 6], ['How contract tests protect service boundaries', 7]],
    steps: [
      { s: 'Manual', c: 'problem', t: 'Checking by hand', sc: s1,
        b: ['A developer changes the discount code and clicks around to check it. It looks fine and goes live. Discounts now apply twice when a page is refreshed, costing €30,000 before anyone notices.', 'Nobody can click through every case before every release.'],
        m: { feedback: 'days (from users)', covers: 'what someone clicked', escaped: 'many' } },
      { s: 'Unit', c: 'solution', t: 'Unit tests', sc: s2,
        b: ['A <b>unit test</b> checks one small piece of code in isolation: given these inputs, expect this output. The pricing function gets a test for the double-discount case.', 'Thousands run in seconds on every change.'],
        ch: ['+ Unit tests'], m: { feedback: 'seconds', covers: 'single functions', escaped: 'fewer' } },
      { s: 'Gaps', c: 'problem', t: 'Passing tests, broken app', sc: s3,
        b: ['All unit tests pass, but the app fails: a database query has a typo and the tests used a fake database.', 'Units can be correct alone and still fail together.'],
        m: { feedback: 'seconds', covers: 'single functions', escaped: 'fewer' } },
      { s: 'Integration', c: 'solution', t: 'Integration tests', sc: s4,
        b: ['<b>Integration tests</b> run real pieces together, such as the code with a real database in a container.', 'Slower, but they catch wiring mistakes, query errors and migrations.'],
        ch: ['+ Integration tests'], m: { feedback: 'minutes', covers: 'parts together', escaped: 'fewer' } },
      { s: 'End-to-end', c: 'technique', t: 'End-to-end tests', sc: s5,
        b: ['<b>End-to-end tests</b> drive the whole system like a user: open the site, sign up, buy something, check the receipt.', 'They give the most confidence and are the slowest and most fragile.'],
        ch: ['+ A few end-to-end journeys'], m: { feedback: 'minutes', covers: 'user journeys', escaped: 'rare' } },
      { s: 'Pyramid', c: 'insight', t: 'The test pyramid', sc: s6,
        b: ['Most tests should be fast unit tests, fewer should be integration tests, and only a handful end-to-end tests for the critical journeys.', 'This gives quick feedback and broad confidence together.'],
        co: ['tip', 'Push each test down to the lowest level that can catch the bug.'],
        m: { feedback: 'minutes', covers: 'user journeys', escaped: 'rare' } },
      { s: 'Flaky', c: 'problem', t: 'Flaky tests', sc: s7,
        b: ['A test that fails randomly one run in ten teaches everyone to ignore failures, and then real bugs slip through.', 'Causes are usually timing, shared test data or network calls. Fix or remove flaky tests immediately.'],
        m: { feedback: 'minutes', covers: 'user journeys', escaped: 'fewer' } },
      { s: 'Contracts', c: 'technique', t: 'Contract tests', sc: s8,
        b: ['Between services, <b>contract tests</b> record what a caller expects from an API. The provider runs them on every change to make sure it still delivers.', 'Breaking changes are caught without running every service together.'],
        m: { feedback: 'minutes', covers: 'service boundaries', escaped: 'rare' } },
      { s: 'What to test', c: 'insight', t: 'Tests that matter', sc: s9,
        b: ['Test behaviour that users and callers rely on, not internal details that change often. Cover edge cases: empty, huge, repeated.', 'Every bug that is fixed gets a test so it never returns.'],
        co: ['warn', 'High coverage numbers do not mean the important cases are tested.'],
        m: { feedback: 'minutes', covers: 'service boundaries', escaped: 'rare' } },
      { s: 'Production', c: 'insight', t: 'Some bugs only show in production', sc: s10,
        b: ['Real traffic, data and scale reveal problems no test environment does. Release gradually and watch metrics closely.', 'The next lesson covers how.'],
        m: { feedback: 'minutes', covers: 'service boundaries', escaped: 'rare' } },
      { s: 'Recap', c: 'recap', t: 'Testing in short', sc: s11,
        b: ['<ul class="takeaways"><li>Automate checks; people cannot click everything.</li><li>Many unit tests, fewer integration, a few end-to-end.</li><li>Contract tests guard service boundaries.</li><li>Fix flaky tests at once.</li><li>Keep watching in production.</li></ul>'],
        co: ['next', 'Next: CI/CD, running these tests and deploying on every change.'],
        m: { feedback: 'minutes', covers: 'service boundaries', escaped: 'rare' } }
    ]
  });
})();

// ---------- CI/CD & Deployments ----------
(() => {
  const dev = laptop(-10, 0, 'Developers');
  const STAGES = [['b', 'Build', 'gray', 'boxes'], ['t', 'Test', 'green', 'flask'], ['s', 'Staging', 'yellow', 'layers']];
  const pipe = (o = {}) => {
    const e = { dev, ...(o.extra || {}) };
    const l = {};
    let prev = 'dev';
    STAGES.forEach(([id, label, color, glyph], i) => {
      if (o.upTo !== undefined && i > o.upTo) return;
      e[id] = box(-4 + i * 4.5, 4 + i * .5, { scale: .55, color, glyph, label, ...((o.each || {})[id] || {}) });
      l['l' + id] = ln(prev, id); prev = id;
    });
    if (!o.noProd) { e.prod = box(10, 9, { color: 'blue', glyph: 'server', label: 'Production', ...(o.prod || {}) }); l.lp = ln(prev, 'prod', { label: o.prodLabel }); }
    e.users = crowd(19, 8, 12, 'Users');
    if (!o.noProd) l.pu = ln('prod', 'users', { heads: 'both' });
    Object.assign(l, o.links || {});
    const route = Object.keys(l).filter(k => k[0] === 'l');
    return scene(e, l, o.f || [fl(route, { kind: 'heavy', rate: .5 }), ...(o.noProd ? [] : [fl('pu', { bounce: true, rate: 1.2 })])]);
  };
  const s1 = scene({ dev, prod: box(10, 9, { color: 'blue', label: 'Production', tags: [tg('release night, 4 h, every 6 weeks', 'red', 'clock')] }), users: crowd(19, 8, 12, 'Users') },
    { dp: ln('dev', 'prod', { label: 'manual steps from a wiki' }), pu: ln('prod', 'users', { heads: 'both' }) }, [fl('dp', { kind: 'heavy', rate: .2 }), fl('pu', { bounce: true, rate: 1.2, back: 'fail' })]);
  const s2 = pipe({ upTo: 1, noProd: true, each: { t: { tags: [tg('every push, ~8 min', 'green', 'check')] } }, extra: { p: panel(-2, 14, 'Continuous integration', ['merge small changes daily', 'every push: build + all tests', 'red build → fix first', '+ problems found within minutes'], { dx: -40, dy: -110, icon: 'refresh' }) } });
  const s3 = pipe({ upTo: 2, prodLabel: 'one click', each: { b: { tags: [tg('image v412', 'gray', 'box')] } }, extra: { p: panel(-2, 14, 'Continuous delivery', ['build one artifact, once', 'same artifact to staging and prod', 'deploy is a script, not a wiki', '+ any green build can ship'], { dx: -40, dy: -110, icon: 'rocket' }) } });
  const s4 = pipe({ prod: { tags: [tg('v412 broke checkout', 'red', 'bug')] }, prodLabel: 'all servers at once', f: [fl(['lb', 'lt', 'ls', 'lp'], { kind: 'heavy', rate: .4 }), fl('pu', { bounce: true, rate: 1.2, back: 'fail' })] });
  const twin = (o = {}) => {
    const s = pipe({ noProd: true, ...o });
    s.entities.blue = box(7, 8, { scale: .7, color: 'blue', label: 'Blue v411', ...(o.blue || {}) });
    s.entities.green = box(13, 10, { scale: .7, color: 'green', label: 'Green v412', ...(o.green || {}) });
    s.entities.lb = box(10, 14, { scale: .6, color: 'yellow', glyph: 'split', label: 'Router' });
    s.links.lp = ln('ls', 'green');
    s.links.rb = ln('lb', 'blue', { heads: 'both', style: o.toGreen ? 'off' : 'solid' });
    s.links.rg = ln('lb', 'green', { heads: 'both', style: o.toGreen ? 'solid' : 'dashed' });
    s.links.ru = ln('lb', 'users', { heads: 'both' });
    s.flows = [fl(['lb', 'lt', 'ls', 'lp'], { kind: 'heavy', rate: .3 }), fl(o.toGreen ? 'ru rg' : 'ru rb', { reverse: false, bounce: true, rate: 1.2 })];
    return s;
  };
  const s5 = twin({ toGreen: true, extra: { p: panel(-2, 14, 'Blue/green', ['run the new version beside the old', 'test it, then switch the router', '+ switching back takes seconds', '! needs double capacity briefly'], { dx: -40, dy: -110, icon: 'refresh' }) } });
  const s6 = pipe({ prod: { label: 'Production', tags: [tg('v412 on 5% · errors normal', 'green', 'activity')] }, prodLabel: 'canary 5% → 25% → 100%', extra: { p: panel(-2, 14, 'Canary release', ['send a small slice of traffic first', 'compare errors and latency', 'widen step by step', '+ auto-stop if metrics worsen'], { dx: -40, dy: -110, icon: 'activity' }) } });
  const s7 = pipe({ prod: { tags: [tg('error rate ×4 → roll back', 'amber', 'undo')] }, prodLabel: 'automatic rollback', f: [fl('lp', { kind: 'retry', rate: .4, reverse: true }), fl('pu', { bounce: true, rate: 1.2 })] });
  const s8 = pipe({ prod: { tags: [tg('new checkout: off', 'violet', 'flag')] }, extra: { p: panel(-2, 14, 'Feature flags', ['code ships switched off', 'turn on for staff, then 1%, 10%…', 'turn off instantly if it misbehaves', '+ deploy ≠ release', '! remove old flags'], { dx: -40, dy: -110, icon: 'flag' }) } });
  const s9 = pipe({ extra: { db: dbx(9, 18, { label: 'Database', labelBelow: true, scale: .8, tags: [tg('add column → backfill → switch → drop', 'violet', 'database')] }) }, links: { pd: ln('prod', 'db', { heads: 'both' }) } });
  s9.entities.p = panel(-2, 14, 'Database changes', ['old and new code run together', 'so each step must work with both', '1. add new column (unused)', '2. write both, backfill', '3. read new · 4. drop old'], { dx: -40, dy: -110, icon: 'database' });
  const s10 = pipe({ prodLabel: '40 small deploys / day', prod: { tags: [tg('small changes, easy to fix', 'green', 'rocket')] }, extra: { p: panel(-2, 14, 'Measure delivery', ['how often you deploy', 'commit → production time', 'share of deploys that fail', 'time to restore service', '+ small and frequent is safer'], { dx: -40, dy: -110, icon: 'gauge' }) } });
  const s11 = ext(s6, { e: { p: panel(-2, 14, 'CI/CD', ['integrate small changes often', 'build once, test automatically', 'deploys are scripted and boring', 'canary or blue/green releases', 'roll back fast; flags for features', 'migrate databases in steps'], { dx: -40, dy: -110, icon: 'rocket' }) } });

  defineLesson('cicd', {
    summary: 'Automate building, testing and releasing so changes reach users quickly, safely and often.',
    minutes: 11, level: 'beginner',
    metrics: ['deploys', 'leadTime', 'failRate', 'restore'],
    legend: ['req', 'res', ['heavy', 'release'], ['retry', 'rollback'], 'fail'],
    goals: [['Why big, rare releases are risky', 0], ['What continuous integration and delivery automate', 1], ['How blue/green and canary releases limit damage', 4], ['How feature flags separate deploy from release', 7], ['How to change databases safely', 8]],
    steps: [
      { s: 'Release night', c: 'problem', t: 'Big, rare releases', sc: s1,
        b: ['Every six weeks, engineers follow a long wiki page of manual steps late at night. Six weeks of changes go out together.', 'When something breaks, nobody knows which of hundreds of changes caused it.'],
        m: { deploys: '1 / 6 weeks', leadTime: '6 weeks', failRate: '30%', restore: '6 h' } },
      { s: 'CI', c: 'solution', t: 'Continuous integration', sc: s2,
        b: ['With <b>continuous integration</b>, developers merge small changes at least daily. Every push automatically builds the code and runs all the tests.', 'A failure is found within minutes and fixed before anything else.'],
        ch: ['+ Build + test on every push'], m: { deploys: '1 / 6 weeks', leadTime: '6 weeks', failRate: '20%', restore: '6 h' } },
      { s: 'CD', c: 'solution', t: 'Continuous delivery', sc: s3,
        b: ['Each passing build produces one artifact, such as a container image. The same artifact goes to staging and then production by script.', 'Any green build can ship with one click. With <b>continuous deployment</b>, it ships automatically.'],
        ch: ['+ Staging', '+ Scripted deploys'], m: { deploys: '5 / day', leadTime: '1 day', failRate: '15%', restore: '1 h' } },
      { s: 'All at once', c: 'problem', t: 'Everyone gets the bug at once', sc: s4,
        b: ['Version 412 has a bug the tests missed. It is deployed to every server at once, so every user hits it immediately.'],
        m: { deploys: '5 / day', leadTime: '1 day', failRate: '15%', restore: '1 h' } },
      { s: 'Blue/green', c: 'technique', t: 'Blue/green deploys', sc: s5,
        b: ['Run the new version (green) next to the old one (blue). Test it, then switch the router. If something is wrong, switch back in seconds.'],
        ch: ['+ Blue/green environments'], m: { deploys: '5 / day', leadTime: '1 day', failRate: '10%', restore: '1 min' } },
      { s: 'Canary', c: 'technique', t: 'Canary releases', sc: s6,
        b: ['A <b>canary</b> release sends a small share of traffic, say 5%, to the new version, and compares its errors and latency with the old one.', 'If it looks healthy, widen gradually; if not, only a few users were affected.'],
        ch: ['+ Canary steps 5% → 100%'], m: { deploys: '20 / day', leadTime: 'hours', failRate: '5%', restore: '5 min' } },
      { s: 'Rollback', c: 'technique', t: 'Automatic rollback', sc: s7,
        b: ['The pipeline watches metrics during a rollout. When the error rate jumps, it stops and rolls back on its own, before a person is even paged.'],
        m: { deploys: '20 / day', leadTime: 'hours', failRate: '5%', restore: '2 min' } },
      { s: 'Flags', c: 'technique', t: 'Feature flags', sc: s8,
        b: ['<b>Feature flags</b> let unfinished features ship turned off. Turn them on for staff, then a small share of users, then everyone; turn them off instantly if needed.', 'Deploying code and releasing a feature become separate decisions.'],
        co: ['tip', 'Remove flags once a feature is fully released, or they pile up.'],
        m: { deploys: '40 / day', leadTime: '< 1 h', failRate: '5%', restore: '1 min' } },
      { s: 'Migrations', c: 'problem', t: 'Changing the database', sc: s9,
        b: ['During a rollout, old and new code run side by side against one database. Renaming a column in one step breaks whichever version does not expect it.', 'Change schemas in compatible steps: add, write both, backfill, switch reads, then remove.'],
        co: ['warn', 'Every schema change must work with both the old and the new code.'],
        m: { deploys: '40 / day', leadTime: '< 1 h', failRate: '5%', restore: '1 min' } },
      { s: 'Measure', c: 'insight', t: 'Small and often is safer', sc: s10,
        b: ['Track four numbers: how often you deploy, how long a change takes to reach users, how many deploys fail, and how fast you recover.', 'Teams that deploy small changes often have fewer and smaller failures.'],
        m: { deploys: '40 / day', leadTime: '< 1 h', failRate: '5%', restore: '1 min' } },
      { s: 'Recap', c: 'recap', t: 'CI/CD in short', sc: s11,
        b: ['<ul class="takeaways"><li>Integrate small changes and test every push.</li><li>Build once; deploy by script.</li><li>Release gradually: canary or blue/green.</li><li>Roll back automatically; use feature flags.</li><li>Migrate databases in compatible steps.</li></ul>'],
        co: ['next', 'Next chapter: whole systems, putting it all together.'],
        m: { deploys: '40 / day', leadTime: '< 1 h', failRate: '5%', restore: '1 min' } }
    ]
  });
})();
