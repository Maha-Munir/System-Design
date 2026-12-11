// ==========================================
// CHAPTER 2 — SCALING
// ==========================================

// Row of servers along the x axis at a given y
function serverRow(n, y, mk, gap = 4.6) {
  const out = {};
  for (let i = 0; i < n; i++) out['s' + i] = box((i - (n - 1) / 2) * gap, y, { scale: .78, label: 'Server ' + 'ABCDEFGH'[i], ...(mk ? mk(i) : {}) });
  return out;
}
const linksTo = (from, ids, o = {}) => Object.fromEntries(ids.map(id => [from + '_' + id, ln(from, id, typeof o === 'function' ? o(id) : o)]));

// ---------- Vertical vs Horizontal Scaling ----------
(() => {
  const one = (o = {}) => scene({
    users: crowd(0, 0, o.n || 5, o.users || '100 users'),
    srv: box(0, 11, { color: 'blue', label: 'Server', sub: '4 vCPU', cpu: .2, ...o.srv })
  }, { us: ln('users', 'srv', { heads: 'both' }) }, o.f || [fl('us', { bounce: true, rate: o.rate || 1 })]);
  const four = (o = {}) => {
    const ids = ['s0', 's1', 's2', 's3'];
    return scene({
      users: crowd(0, 0, o.n || 14, o.users || '500,000 users'),
      ...serverRow(4, 12, i => ({ color: 'blue', cpu: o.cpu ?? .52, ...(o.each ? o.each(i) : {}) })),
      ...(o.extra || {})
    }, linksTo('users', ids, id => ({ style: o.style || 'solid', heads: 'end' })),
    o.f || ids.map(id => fl('users_' + id, { bounce: true, rate: o.rate || 1.2 })));
  };

  const s1 = one();
  const s2 = one({ n: 16, users: '12,000 users', srv: { cpu: .99, heat: .7 }, f: [fl('us', { bounce: true, rate: 3, kind: 'slow', hold: .8 }), fl('us', { rate: 1.2, kind: 'fail' })] });
  const s3 = one({ n: 16, users: '12,000 users', srv: { cpu: .55, scale: 1.25, color: 'green', sub: '16 vCPU', tags: [tg('4 → 16 vCPU', 'green', 'trendingUp')] }, rate: 3 });
  const s4 = one({ n: 16, users: '500,000 users', srv: { cpu: .97, heat: .45, scale: 1.5, color: 'violet', sub: '192 vCPU · 768 GB', tags: [tg('largest machine on offer', 'amber', 'alert')] }, f: [fl('us', { bounce: true, rate: 3, kind: 'slow', hold: .8 }), fl('us', { rate: 1, kind: 'fail' })] });
  const s5 = one({ n: 16, users: '500,000 users', srv: { dead: true, scale: 1.5, sub: '192 vCPU · 768 GB' }, f: [fl('us', { rate: 3, kind: 'fail' })] });
  const s6 = four();
  const s7 = four({ n: 4, users: '50,000 users', cpu: .05, rate: .4, extra: { idle: note(4, 16, '4 servers, mostly idle', { tone: 'amber', icon: 'moon', z: 3 }) } });
  const s8 = four({ n: 6, users: '50,000 users', each: i => i < 2 ? { cpu: .5 } : { ghost: true, label: 'spare', cpu: null }, f: [fl('users_s0', { bounce: true, rate: .8 }), fl('users_s1', { bounce: true, rate: .8 })], style: 'solid', extra: { asg: note(6, 17, 'autoscaling: 2 of 2–8 running', { tone: 'green', icon: 'gauge', z: 3 }) } });
  const s9 = (() => {
    const sc = scene({
      users: crowd(0, 0, 16, '750,000 users', { labelTone: 'amber' }),
      ...serverRow(4, 11, () => ({ color: 'orange', cpu: .98, heat: .5 })),
      b0: box(-6.9, 17, { ghost: true, scale: .78, label: 'booting', tags: [tg('≈ 3 min', 'amber', 'hourglass')] }),
      b1: box(-2.3, 17, { ghost: true, scale: .78, label: 'booting' }),
      b2: box(2.3, 17, { ghost: true, scale: .78, label: 'booting' }),
      b3: box(6.9, 17, { ghost: true, scale: .78, label: 'booting' })
    }, linksTo('users', ['s0', 's1', 's2', 's3']),
    [...['s0', 's1', 's2', 's3'].map(id => fl('users_' + id, { bounce: true, rate: 1.4, kind: 'slow', hold: .6 })), fl('users_s1', { kind: 'fail', rate: .8 }), fl('users_s3', { kind: 'fail', rate: .8 })]);
    return sc;
  })();
  const s10 = four({ each: i => i === 1 ? { dead: true, cpu: null } : { cpu: .55 }, extra: { q: note(-6, 5, 'which address do I use?', { tone: 'amber', icon: 'signpost', z: 4 }) }, f: [fl('users_s0', { bounce: true }), fl('users_s1', { kind: 'fail', rate: 1.2 }), fl('users_s2', { bounce: true }), fl('users_s3', { bounce: true })] });
  const s11 = four({ extra: { p: panel(8, 12, 'Two ways to grow', ['Scale up: a bigger machine', '  simple · has a ceiling · one failure', 'Scale out: more machines', '  no ceiling · survives failures', '+ autoscale to follow demand'], { dx: 60, dy: -40, icon: 'layers' }) } });

  defineLesson('vertical-horizontal', {
    summary: 'When one server is no longer enough, you can buy a bigger one or add more of them. Learn when each works and where each breaks.',
    minutes: 11, level: 'beginner',
    metrics: ['users', 'rps', 'p95', 'errors', 'cost'],
    legend: ['req', 'fail'],
    goals: [['What happens when a single server runs out of room', 1], ['Why scaling up hits a ceiling', 3], ['Why one server is also one point of failure', 4], ['How scaling out spreads load across machines', 5], ['How autoscaling follows demand, and its limits', 7]],
    steps: [
      { s: 'One server', c: 'setup', t: 'Everything on one machine', sc: s1,
        b: ['A new app starts on a single server with 4 virtual CPUs. It runs the code, holds the data and answers 100 users without breaking a sweat.', 'It is cheap, simple to reason about and easy to deploy. For many products this is the right start.'],
        m: { users: 100, rps: 4, p95: 80, errors: 0, cost: 150 } },
      { s: 'Viral spike', c: 'problem', t: 'A post goes viral', sc: s2,
        b: ['Overnight the app has 12,000 users sending 480 requests a second. The CPU is pinned at 100% and requests pile up waiting.', 'Pages take seconds to load and some requests time out completely.'],
        co: ['warn', 'A saturated server does not just slow down a bit. Queues grow until timeouts start failing requests.'],
        ch: ['~ 100 → 12,000 users', '~ CPU 20% → 100%'], m: { users: 12000, rps: 480, p95: 2400, errors: 17, cost: 150 } },
      { s: 'Scale up', c: 'solution', t: 'Scale up: buy a bigger machine', sc: s3,
        b: ['The quickest fix is <b>vertical scaling</b>: move to a server with 16 vCPUs. No code changes, just a restart on bigger hardware.', 'The same traffic now uses about half the machine, and latency drops back to normal.'],
        co: ['tip', 'Scaling up is often the right first move. It buys time without adding moving parts.'],
        ch: ['~ 4 → 16 vCPU', '~ Cost $150 → $600 / month'], m: { users: 12000, rps: 480, p95: 110, errors: 0, cost: 600 } },
      { s: 'The ceiling', c: 'tradeoff', t: 'Bigger machines run out', sc: s4,
        b: ['Growth continues to 500,000 users. You keep upgrading until you reach the largest machine the provider sells: 192 vCPUs and 768 GB of memory.', 'It costs a fortune, and it is still not enough.'],
        co: ['warn', 'Price grows faster than power at the top end, and there is always a biggest machine.'],
        ch: ['~ 192 vCPU · 768 GB', '~ Cost $7,200 / month'], m: { users: 500000, rps: 20000, p95: 3100, errors: 12, cost: 7200 } },
      { s: 'One failure', c: 'problem', t: 'One machine is one failure', sc: s5,
        b: ['Then the giant server has a hardware fault, or simply needs a security reboot. Every user is offline until it comes back.', 'However large it is, a single server is a single point of failure.'],
        co: ['warn', 'Vertical scaling never improves availability. You still have exactly one of everything.'],
        ch: ['− Server down'], m: { users: 500000, rps: 20000, p95: null, errors: 100, cost: 7200 } },
      { s: 'Scale out', c: 'solution', t: 'Scale out: add more machines', sc: s6,
        b: ['<b>Horizontal scaling</b> runs the app on several ordinary servers and shares the traffic between them. Four servers each carry about a quarter of the load.', 'Need more capacity? Add another server. Lose one? The others keep going.'],
        co: ['tip', 'This only works if any server can handle any request. Later lessons show how to make servers interchangeable.'],
        ch: ['+ Servers B, C, D', '~ Each server ~52% busy'], m: { users: 500000, rps: 20000, p95: 95, errors: 0, cost: 14400 } },
      { s: 'Night time', c: 'problem', t: 'Paying for idle machines', sc: s7,
        b: ['At 3 a.m. traffic falls to a tenth. All four servers sit at about 5% CPU, and you pay for every one of them.', 'Capacity sized for the peak is wasted most of the day.'],
        co: ['insight', 'Fixed capacity is a bet on the peak. Bet high and you waste money; bet low and you fail at the worst time.'],
        ch: ['~ Traffic falls overnight'], m: { users: 50000, rps: 2000, p95: 90, errors: 0, cost: 14400 } },
      { s: 'Autoscale', c: 'solution', t: 'Autoscaling follows demand', sc: s8,
        b: ['An autoscaler watches a signal such as average CPU and adds or removes servers within limits, here between 2 and 8.', 'At night it shrinks to 2 servers; in the evening it grows again. You pay for roughly what you use.'],
        co: ['tip', 'Scale on a signal that rises before users suffer, such as CPU or queue length, and keep a sensible minimum.'],
        ch: ['+ Autoscaling group (2–8)', '~ 2 servers running'], m: { users: 50000, rps: 2000, p95: 90, errors: 0, cost: 10800 } },
      { s: 'Flash sale', c: 'problem', t: 'Faster than the autoscaler', sc: s9,
        b: ['A flash sale sends traffic up 50% in a minute. The autoscaler reacts, but new servers need about three minutes to boot and warm up.', 'For those minutes the running servers are overloaded and a third of requests fail.'],
        co: ['warn', 'Autoscaling is not instant. For known events, scale up ahead of time and keep spare headroom.'],
        ch: ['+ 4 servers booting (≈ 3 min)'], m: { users: 750000, rps: 30000, p95: 2800, errors: 36, cost: 21600 } },
      { s: 'Who routes?', c: 'problem', t: 'Who sends users to which server?', sc: s10,
        b: ['With several servers, each user’s browser has to pick an address. If it picked Server B and B crashes, that user gets errors while the other servers sit ready.', 'Something needs to spread traffic and steer it away from broken machines.'],
        co: ['insight', 'That job belongs to a load balancer, the subject of the next lesson.'],
        ch: ['− Server B down'], m: { users: 500000, rps: 20000, p95: 95, errors: 25, cost: 14400 } },
      { s: 'Recap', c: 'recap', t: 'Scaling up and out', sc: s11,
        b: ['<ul class="takeaways"><li>Scale up: a bigger machine. Simple, but it has a ceiling and is still one point of failure.</li><li>Scale out: more machines. No ceiling and survives failures.</li><li>Scaling out needs interchangeable servers and something to route traffic.</li><li>Autoscaling matches capacity to demand, but takes minutes to react.</li></ul>'],
        co: ['tip', 'In interviews, start simple, say where it breaks, and then scale out.'],
        m: { users: 500000, rps: 20000, p95: 95, errors: 0, cost: 14400 } }
    ]
  });
})();

// ---------- Load Balancing ----------
(() => {
  const ids = ['s0', 's1', 's2'];
  const mk = (o = {}) => scene({
    users: crowd(0, 0, 14, '200,000 users'),
    ...(o.noLb ? {} : { lb: box(0, 7.5, { color: 'yellow', glyph: 'split', label: 'Load balancer', w: 1.9, h: 1.5, ...(o.lb || {}) }) }),
    ...serverRow(3, 16, i => ({ color: 'blue', cpu: .33, ...(o.each ? o.each(i) : {}) }), 5.2),
    ...(o.extra || {})
  }, {
    ...(o.noLb ? linksTo('users', ids) : { ul: ln('users', 'lb', { heads: 'both' }), ...linksTo('lb', ids, id => ({ heads: 'both', ...(o.link ? o.link(id) : {}) })) }),
    ...(o.links || {})
  }, o.f || ids.map(id => fl('ul lb_' + id, { bounce: true, rate: .9 })));

  const s1 = mk({ noLb: true, each: i => i === 0 ? { cpu: .97, heat: .6, tags: [tg('most traffic', 'red', 'alert')] } : { cpu: .2 },
    f: [fl('users_s0', { bounce: true, rate: 3, kind: 'slow', hold: .7 }), fl('users_s0', { kind: 'fail', rate: .6 }), fl('users_s1', { bounce: true, rate: .4 }), fl('users_s2', { bounce: true, rate: .4 })],
    extra: { dns: note(-7, 7, 'DNS keeps handing out A', { tone: 'amber', icon: 'globe', z: 2 }) } });
  const s2 = mk({ lb: { tags: [tg('one address', 'green', 'globe')] } });
  const s3 = mk({ each: i => ({ tags: [tg('requests ' + [1, 2, 3][i] + ', ' + [4, 5, 6][i] + ', …', 'gray', 'listOrdered')] }), f: ids.map((id, i) => fl('ul lb_' + id, { bounce: true, rate: .7, delay: i * .5 })) });
  const s4 = mk({ each: i => i === 1 ? { cpu: .97, heat: .6, tags: [tg('23 queued', 'red', 'hourglass')] } : { cpu: .25 },
    f: [fl('ul lb_s0', { bounce: true, rate: .8 }), fl('ul lb_s1', { bounce: true, kind: 'heavy', rate: .8, hold: 1.6, speed: .6 }), fl('ul lb_s2', { bounce: true, rate: .8 })] });
  const s5 = mk({ each: i => ({ cpu: [.45, .55, .5][i], tags: [tg(['3', '8', '4'][i] + ' open', 'violet', 'network')] }), lb: { sub: 'least connections' },
    f: [fl('ul lb_s0', { bounce: true, rate: 1.1 }), fl('ul lb_s1', { bounce: true, kind: 'heavy', rate: .4, hold: 1.4, speed: .6 }), fl('ul lb_s2', { bounce: true, rate: 1 })] });
  const s6 = mk({ each: i => i === 2 ? { dead: true, cpu: null } : { cpu: .5 }, link: id => id === 's2' ? { style: 'off' } : {},
    f: [fl('ul lb_s0', { bounce: true, rate: 1 }), fl('ul lb_s1', { bounce: true, rate: 1 }), ...ids.map(id => fl('lb_' + id, { kind: 'ping', back: 'ping', bounce: true, rate: .5, fail: id === 's2' }))] });
  const s7 = mk({ lb: { dead: true }, f: [fl('ul', { kind: 'fail', rate: 2 })] });
  const pair = (o) => scene({
    users: crowd(0, 0, 14, '200,000 users'),
    vip: note(0, 4.2, 'VIP 203.0.113.10', { icon: 'globe', z: 2.2, tone: 'violet' }),
    lb: box(-2.6, 8.5, { color: 'yellow', glyph: 'split', label: 'LB 1', w: 1.6, h: 1.4, tags: [tg(o.lb1Tag || 'active', o.lb1Dead ? 'red' : 'green')], dead: o.lb1Dead }),
    lb2: box(3.4, 9.5, { color: o.lb2Active ? 'yellow' : 'white', glyph: 'split', label: 'LB 2', w: 1.6, h: 1.4, tags: [tg(o.lb2Active ? 'active now' : 'standby', o.lb2Active ? 'green' : 'gray')] }),
    ...serverRow(3, 17, () => ({ color: 'blue', cpu: .33 }), 5.2)
  }, {
    u1: ln('users', 'lb', { heads: 'both', style: o.lb1Dead ? 'off' : 'solid' }), u2: ln('users', 'lb2', { heads: 'both', style: o.lb2Active ? 'solid' : 'off' }),
    hb: ln('lb', 'lb2', { heads: 'both', style: 'dashed', label: 'heartbeat' }),
    ...linksTo(o.lb2Active ? 'lb2' : 'lb', ids, { heads: 'both' })
  }, o.lb2Active ? ids.map(id => fl('u2 lb2_' + id, { bounce: true, rate: .9 })) : [...ids.map(id => fl('u1 lb_' + id, { bounce: true, rate: .9 })), fl('hb', { kind: 'ping', back: 'ping', bounce: true, rate: .6 })]);
  const s8 = pair({});
  const s9 = pair({ lb1Dead: true, lb1Tag: 'down', lb2Active: true });
  const s10 = scene({
    users: crowd(0, 0, 14, '200,000 users'),
    lb: box(0, 7.5, { color: 'yellow', glyph: 'split', label: 'Load balancer', w: 1.9, h: 1.5, sub: 'routes by path' }),
    a0: box(-7, 15, { scale: .72, color: 'blue', label: 'API', cpu: .4 }), a1: box(-2.5, 16.5, { scale: .72, color: 'blue', label: 'API', cpu: .4 }),
    i0: box(3, 18, { scale: .72, color: 'teal', glyph: 'image', label: 'Images', cpu: .3 }), i1: box(7.5, 19.5, { scale: .72, color: 'teal', glyph: 'image', label: 'Images', cpu: .3 })
  }, {
    ul: ln('users', 'lb', { heads: 'both' }),
    la0: ln('lb', 'a0', { heads: 'both', label: '/api/*', labelTone: 'blue' }), la1: ln('lb', 'a1', { heads: 'both' }),
    li0: ln('lb', 'i0', { heads: 'both' }), li1: ln('lb', 'i1', { heads: 'both', label: '/images/*', labelTone: 'teal' })
  }, ['la0', 'la1', 'li0', 'li1'].map(l => fl('ul ' + l, { bounce: true, rate: .7 })));
  const s11 = mk({ each: i => [{ color: 'green', label: 'v2', tags: [tg('v2', 'green')] }, { cpu: .2, label: 'v1', tags: [tg('draining', 'amber', 'hourglass')] }, { label: 'v1', tags: [tg('v1', 'gray')] }][i],
    link: id => id === 's1' ? { style: 'dashed' } : {}, f: [fl('ul lb_s0', { bounce: true, rate: 1.1 }), fl('lb_s1', { bounce: true, rate: .25, reverse: true, kind: 'res' }), fl('ul lb_s2', { bounce: true, rate: 1.1 })] });
  const s12 = mk({ extra: { p: panel(10, 16, 'Load balancer jobs', ['spread requests across servers', 'skip servers that fail checks', 'one stable address for clients', 'route by path or host', 'drain servers for deploys', '# run two so it is not a SPOF'], { dx: 70, dy: -40, icon: 'split' }) } });

  defineLesson('load-balancing', {
    summary: 'Put one front door in front of many servers so traffic is spread evenly and broken servers are quietly skipped.',
    minutes: 12, level: 'beginner',
    metrics: ['users', 'rps', 'p95', 'errors', 'healthy'],
    legend: ['req', ['heavy', 'heavy request'], ['ping', 'health check'], 'fail'],
    goals: [['Why clients should not pick servers themselves', 1], ['How round robin and least-connections differ', 4], ['How health checks keep traffic off broken servers', 5], ['How to stop the load balancer itself being a single point of failure', 8], ['How load balancers help with path routing and safe deploys', 9]],
    steps: [
      { s: 'Hot spot', c: 'problem', t: 'Three servers, one doing all the work', sc: s1,
        b: ['You run three servers and publish all three addresses in DNS. Clients and resolvers cache answers, so most users end up on Server A.', 'A is overloaded while B and C are nearly idle.'],
        co: ['warn', 'DNS is a poor load balancer: answers are cached for minutes and it cannot see which servers are busy or broken.'],
        ch: ['~ Most traffic lands on Server A'], m: { users: 200000, rps: 6000, p95: 1800, errors: 12, healthy: '3 / 3' } },
      { s: 'Add an LB', c: 'solution', t: 'Put a load balancer in front', sc: s2,
        b: ['A <b>load balancer</b> owns the one public address. Every request arrives there and it forwards each one to a server behind it.', 'Clients no longer know or care how many servers exist.'],
        co: ['insight', 'Because all traffic passes through it, the load balancer is the natural place to make routing decisions.'],
        ch: ['+ Load balancer', '~ Clients use one address'], m: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: '3 / 3' } },
      { s: 'Round robin', c: 'technique', t: 'Round robin: take turns', sc: s3,
        b: ['The simplest rule is <b>round robin</b>: request 1 to A, 2 to B, 3 to C, 4 to A again, and so on.', 'When requests are all similar, every server gets the same share.'],
        co: ['tip', 'Weighted round robin sends more to bigger servers, for example 2 requests to a large machine for each 1 to a small one.'],
        ch: ['~ A → B → C → A …'], m: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: '3 / 3' } },
      { s: 'Heavy work', c: 'problem', t: 'Not all requests are equal', sc: s4,
        b: ['Some requests are heavy, like generating a report. Round robin ignores that, so B happens to get several heavy ones in a row.', 'B ends up 97% busy with 23 requests queued while A and C are mostly free.'],
        co: ['warn', 'Equal turns are not equal work. Round robin only balances well when requests cost roughly the same.'],
        ch: ['+ Heavy requests', '~ Server B: 23 queued'], m: { users: 200000, rps: 6000, p95: 1200, errors: 3, healthy: '3 / 3' } },
      { s: 'Least conns', c: 'technique', t: 'Send work to the least busy', sc: s5,
        b: ['With <b>least connections</b> the load balancer counts the open requests on each server and picks the one with the fewest.', 'A server stuck on heavy work naturally gets fewer new requests until it catches up.'],
        co: ['tip', 'Other options include picking two servers at random and using the less busy one, which works well at large scale.'],
        ch: ['~ Least-connections routing'], m: { users: 200000, rps: 6000, p95: 140, errors: 0, healthy: '3 / 3' } },
      { s: 'Health checks', c: 'technique', t: 'Health checks skip broken servers', sc: s6,
        b: ['Every few seconds the load balancer calls a small endpoint like <code>/health</code> on each server. If C stops answering a few times in a row, it is taken out of rotation.', 'Users never see C’s failure; traffic quietly shifts to A and B.'],
        co: ['insight', 'A good health check tests what the server needs to do real work, such as reaching its database, not just that the process is alive.'],
        ch: ['+ Health checks', '− Server C removed from rotation'], m: { users: 200000, rps: 6000, p95: 150, errors: 0, healthy: '2 / 3' } },
      { s: 'LB fails', c: 'problem', t: 'What if the load balancer fails?', sc: s7,
        b: ['All traffic now passes through one load balancer. If that machine dies, every server behind it becomes unreachable at once.', 'We removed one single point of failure and created another.'],
        co: ['warn', 'Anything every request passes through must itself be redundant.'],
        ch: ['− Load balancer down'], m: { users: 200000, rps: 6000, p95: null, errors: 100, healthy: '3 / 3' } },
      { s: 'Standby', c: 'solution', t: 'Run a standby load balancer', sc: s8,
        b: ['Run two load balancers. They share a <b>virtual IP</b> that only the active one answers, and they send each other heartbeats.', 'The standby does nothing but watch, ready to take over.'],
        co: ['tip', 'Cloud load balancers do this for you behind the scenes, spread across several machines and zones.'],
        ch: ['+ Standby load balancer', '+ Shared virtual IP', '+ Heartbeats'], m: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: '3 / 3' } },
      { s: 'Failover', c: 'solution', t: 'Failover in seconds', sc: s9,
        b: ['LB 1 crashes and its heartbeats stop. Within a few seconds LB 2 claims the virtual IP and starts forwarding traffic.', 'Users might see one slow request. The address never changed, so nothing else needs updating.'],
        co: ['insight', 'Failover works because clients talk to an address, not a machine.'],
        ch: ['− LB 1 down', '~ LB 2 takes the virtual IP'], m: { users: 200000, rps: 6000, p95: 95, errors: 0, healthy: '3 / 3' } },
      { s: 'By path', c: 'technique', t: 'Route by path', sc: s10,
        b: ['Layer-7 load balancers read the HTTP request, so they can route on its contents. Requests for <code>/api/*</code> go to API servers; <code>/images/*</code> go to image servers.', 'Each group can be sized and deployed separately.'],
        co: ['tip', 'A layer-4 balancer only sees addresses and ports. It is faster but cannot route by URL, header or cookie.'],
        ch: ['+ /api/* → API servers', '+ /images/* → image servers'], m: { users: 200000, rps: 6000, p95: 85, errors: 0, healthy: '3 / 3' } },
      { s: 'Deploy', c: 'technique', t: 'Deploy without downtime', sc: s11,
        b: ['To release v2, take one server at a time out of rotation. The load balancer stops sending it new requests and lets the current ones finish: this is <b>draining</b>.', 'Upgrade it, let it pass health checks, put it back, and move to the next.'],
        co: ['tip', 'A rolling deploy keeps most capacity online the whole time. Plan for one server fewer during the release.'],
        ch: ['~ Server A on v2', '~ Server B draining'], m: { users: 200000, rps: 6000, p95: 95, errors: 0, healthy: '2 / 3' } },
      { s: 'Recap', c: 'recap', t: 'Load balancing in short', sc: s12,
        b: ['<ul class="takeaways"><li>A load balancer gives clients one address and spreads requests behind it.</li><li>Round robin is simple; least-connections copes with uneven work.</li><li>Health checks remove broken servers automatically.</li><li>Run load balancers in pairs so they are not a single point of failure.</li><li>Use them to route by path and to drain servers during deploys.</li></ul>'],
        co: ['next', 'Next: making servers truly interchangeable so any of them can serve any user.'],
        m: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: '3 / 3' } }
    ]
  });
})();

// ---------- Stateless Services ----------
(() => {
  const ids = ['s0', 's1', 's2'];
  const mk = (o = {}) => scene({
    alice: laptop(0, 0, 'Alice', { tags: o.aliceTags || [] }),
    lb: box(0, 7.5, { color: 'yellow', glyph: 'split', label: 'Load balancer', w: 1.9, h: 1.5, sub: o.lbSub }),
    ...serverRow(3, 16, i => ({ color: 'blue', ...(o.each ? o.each(i) : {}) }), 5.2),
    ...(o.extra || {})
  }, { al: ln('alice', 'lb', { heads: 'both' }), ...linksTo('lb', ids, id => ({ heads: 'both', ...(o.link ? o.link(id) : {}) })), ...(o.links || {}) }, o.f);
  const memTag = tg('session in memory', 'violet', 'key');
  const s1 = scene({ alice: laptop(0, 0, 'Alice'), srv: box(0, 11, { color: 'blue', label: 'Server A', tags: [memTag] }) },
    { as: ln('alice', 'srv', { heads: 'both', label: 'cookie: session=42' }) }, [fl('as', { kind: 'mine', back: 'res', bounce: true, rate: .8 })]);
  const s2 = mk({ each: i => i === 0 ? { tags: [memTag] } : { tags: [tg('who is this?', 'red', 'alert')] },
    f: [fl('al lb_s0', { kind: 'mine', bounce: true, rate: .35 }), fl('al lb_s1', { kind: 'fail', rate: .35, delay: .9 }), fl('al lb_s2', { kind: 'fail', rate: .35, delay: 1.8 })] });
  const s3 = mk({ lbSub: 'sticky sessions', each: i => i === 0 ? { tags: [memTag], cpu: .7 } : { cpu: .3 }, link: id => id === 's0' ? { label: 'Alice → always A', labelTone: 'violet' } : { style: 'dashed' },
    f: [fl('al lb_s0', { kind: 'mine', bounce: true, rate: 1 })] });
  const s4 = mk({ lbSub: 'sticky sessions', each: i => i === 0 ? { dead: true } : {}, link: id => id === 's0' ? {} : { style: 'dashed' },
    aliceTags: [tg('logged out', 'red', 'lock')], f: [fl('al lb_s0', { kind: 'fail', rate: 1 })] });
  const store = { store: box(9, 22, { color: 'red', glyph: 'key', label: 'Session store', w: 1.8, h: 1.6, tags: [tg('session 42 → Alice', 'violet', 'key')] }) };
  const storeLinks = Object.fromEntries(ids.map(id => ['st_' + id, ln(id, 'store', { heads: 'both', style: 'dashed' })]));
  const s5 = mk({ extra: store, links: storeLinks, each: () => ({ tags: [tg('stateless', 'green', 'check')] }),
    f: ids.flatMap((id, i) => [fl('al lb_' + id, { kind: 'mine', bounce: true, rate: .35, delay: i * .9, hold: .5 }), fl('st_' + id, { kind: 'write', bounce: true, rate: .35, delay: i * .9 + .3 })]) });
  const s6 = mk({ extra: store, links: storeLinks, each: i => i === 0 ? { dead: true } : { cpu: .5 }, link: id => id === 's0' ? { style: 'off' } : {}, aliceTags: [tg('still logged in', 'green', 'check')],
    f: [fl('al lb_s1', { kind: 'mine', bounce: true, rate: .6 }), fl('al lb_s2', { kind: 'mine', bounce: true, rate: .6, delay: .8 }), fl('st_s1', { kind: 'write', bounce: true, rate: .4 })] });
  const s7 = mk({ aliceTags: [tg('signed token', 'violet', 'key')], each: () => ({ tags: [tg('checks signature', 'green', 'shield')] }),
    links: {}, f: ids.map((id, i) => fl('al lb_' + id, { kind: 'mine', bounce: true, rate: .4, delay: i * .8 })) });
  const s8 = mk({ aliceTags: [tg('uploads photo.jpg', 'gray', 'image')], each: i => i === 0 ? { tags: [tg('photo.jpg on local disk', 'amber', 'file')] } : { tags: [tg('photo not found', 'red', 'alert')] },
    f: [fl('al lb_s0', { kind: 'write', rate: .5 }), fl('al lb_s1', { kind: 'fail', rate: .4, delay: 1 }), fl('al lb_s2', { kind: 'fail', rate: .4, delay: 2 })] });
  const s9 = mk({ extra: { obj: box(9, 22, { color: 'teal', glyph: 'cloud', label: 'Object storage', w: 2, h: 1.5, tags: [tg('photo.jpg', 'teal', 'image')] }) },
    links: Object.fromEntries(ids.map(id => ['ob_' + id, ln(id, 'obj', { heads: 'both', style: 'dashed' })])), each: () => ({ tags: [tg('stateless', 'green', 'check')] }),
    f: [fl('al lb_s0', { kind: 'mine', rate: .4 }), fl('ob_s0', { kind: 'write', rate: .4, delay: .9 }), fl('al lb_s2', { kind: 'mine', bounce: true, rate: .4, delay: 1.5 }), fl('ob_s2', { bounce: true, rate: .4, delay: 2 })] });
  const s10 = mk({ extra: { ...store, p: panel(-8, 16, 'Where state lives', ['sessions   → shared store or token', 'files      → object storage', 'data       → the database', '= app servers keep nothing'], { dx: -180, dy: -20, icon: 'boxes' }) }, links: storeLinks,
    each: () => ({ tags: [tg('stateless', 'green', 'check')] }), f: ids.map((id, i) => fl('al lb_' + id, { kind: 'mine', bounce: true, rate: .4, delay: i * .8 })) });

  defineLesson('stateless', {
    summary: 'Keep user state out of individual servers so any server can handle any request, and losing one costs nothing.',
    minutes: 10, level: 'beginner',
    metrics: ['ok', 'survive', 'scale', 'extra'],
    legend: [['mine', 'Alice’s request'], 'res', ['write', 'state read / write'], 'fail'],
    goals: [['Why state in server memory breaks load balancing', 1], ['Why sticky sessions only hide the problem', 3], ['How a shared session store makes servers interchangeable', 5], ['How signed tokens remove the lookup altogether', 6], ['Why files belong in object storage, not on local disk', 8]],
    steps: [
      { s: 'Logged in', c: 'setup', t: 'One server remembers Alice', sc: s1,
        b: ['Alice logs in. The server creates session 42, keeps “session 42 = Alice” in its memory and sends Alice a cookie with the number.', 'On each request the cookie comes back, the server looks up 42 and knows who she is.'],
        m: { ok: '1 / 1', survive: '—', scale: '—', extra: '+0 ms' } },
      { s: 'Logged out', c: 'problem', t: 'Add servers and Alice keeps logging out', sc: s2,
        b: ['Now a load balancer spreads Alice’s requests over three servers. Only Server A has session 42 in memory.', 'When a request lands on B or C, they have never heard of her and send her back to the login page.'],
        co: ['insight', 'State stored inside one server ties a user to that server. That defeats the point of having several.'],
        ch: ['+ Load balancer', '+ Servers B and C'], m: { ok: '1 / 3', survive: 'no', scale: 'no', extra: '+0 ms' } },
      { s: 'Sticky', c: 'solution', t: 'Sticky sessions pin Alice to A', sc: s3,
        b: ['A quick fix is <b>sticky sessions</b>: the load balancer remembers that Alice belongs to A and always sends her there.', 'She stays logged in. But the load is no longer free to move, and new servers only receive new users.'],
        co: ['warn', 'Stickiness hides the problem rather than solving it. Popular users can overload one server while others idle.'],
        ch: ['~ Load balancer pins Alice to A'], m: { ok: '3 / 3', survive: 'no', scale: 'limited', extra: '+0 ms' } },
      { s: 'A dies', c: 'problem', t: 'Server A crashes', sc: s4,
        b: ['Server A crashes or is replaced during a deploy. Every session in its memory disappears with it.', 'Alice and everyone else pinned to A are logged out, mid-checkout in some cases.'],
        ch: ['− Server A down', '− Sessions in A’s memory lost'], m: { ok: '0 / 3', survive: 'no', scale: 'limited', extra: '+0 ms' } },
      { s: 'Shared store', c: 'solution', t: 'Move sessions to a shared store', sc: s5,
        b: ['Keep sessions in a fast <b>shared store</b>, such as an in-memory key–value database, that every server can read.', 'Any server receiving session 42 looks it up there. Servers now hold nothing users depend on: they are <b>stateless</b>.'],
        co: ['tip', 'The lookup adds about a millisecond, a small price for servers you can add, remove or replace freely.'],
        ch: ['+ Session store', '− Sticky sessions'], m: { ok: '3 / 3', survive: 'yes', scale: 'yes', extra: '+1 ms' } },
      { s: 'Lose one', c: 'insight', t: 'Losing a server no longer matters', sc: s6,
        b: ['Server A crashes again. The load balancer’s health check notices and sends Alice to B and C instead.', 'Her session lives in the store, so she notices nothing.'],
        co: ['insight', 'Stateless servers turn crashes, deploys and autoscaling into non-events.'],
        ch: ['− Server A down', '~ Alice still logged in'], m: { ok: '3 / 3', survive: 'yes', scale: 'yes', extra: '+1 ms' } },
      { s: 'Tokens', c: 'technique', t: 'Or carry state in a signed token', sc: s7,
        b: ['Another option puts the session in the client. The server gives Alice a <b>signed token</b> saying “user Alice, expires at 18:00”.', 'Any server can verify the signature with a shared key, with no lookup at all.'],
        co: ['tip', 'Tokens are hard to revoke before they expire. Keep them short-lived and pair them with a refresh step.'],
        ch: ['+ Signed token in the client', '− Session store lookup'], m: { ok: '3 / 3', survive: 'yes', scale: 'yes', extra: '+0 ms' } },
      { s: 'Uploads', c: 'problem', t: 'Files are state too', sc: s8,
        b: ['Alice uploads a photo and Server A saves it to its own disk. When her next request reaches B, the photo is missing.', 'Anything written to local disk ties users to one server, just like in-memory sessions did.'],
        ch: ['+ photo.jpg on Server A’s disk'], m: { ok: '1 / 3', survive: 'no', scale: 'no', extra: '+0 ms' } },
      { s: 'Object store', c: 'solution', t: 'Put files in object storage', sc: s9,
        b: ['Store uploads in shared <b>object storage</b>. Every server writes there and reads from there.', 'Local disks are only scratch space, safe to lose with the server.'],
        co: ['tip', 'Object storage is cheap, durable and built for exactly this. The Files & Media lesson goes deeper.'],
        ch: ['+ Object storage', '~ Local disk only for temporary files'], m: { ok: '3 / 3', survive: 'yes', scale: 'yes', extra: '+0 ms' } },
      { s: 'Recap', c: 'recap', t: 'Stateless services in short', sc: s10,
        b: ['<ul class="takeaways"><li>State held inside one server ties users to it.</li><li>Sticky sessions hide that, but break on crashes and uneven load.</li><li>Keep sessions in a shared store, or in signed tokens.</li><li>Keep files in object storage and data in the database.</li><li>Stateless servers can be added, removed or replaced at any time.</li></ul>'],
        co: ['next', 'Next: caching, to stop the database becoming the new bottleneck.'],
        m: { ok: '3 / 3', survive: 'yes', scale: 'yes', extra: '+1 ms' } }
    ]
  });
})();

// ---------- Caching ----------
(() => {
  const mk = (o = {}) => scene({
    users: crowd(0, 0, 12, 'Users'),
    app: box(0, 9, { color: 'blue', label: 'App', cpu: .4 }),
    ...(o.cache ? { cache: box(8, 11, { color: 'orange', glyph: 'zap', label: 'Cache', w: 1.8, h: 1.4, ...o.cache }) } : {}),
    db: dbx(0, 18, { label: 'Database', ...(o.db || {}) }),
    ...(o.extra || {})
  }, {
    ua: ln('users', 'app', { heads: 'both' }),
    ad: ln('app', 'db', { heads: 'both', ...(o.adLink || {}) }),
    ...(o.cache ? { ac: ln('app', 'cache', { heads: 'both', ...(o.acLink || {}) }) } : {}),
    ...(o.links || {})
  }, o.f || [fl('ua ad', { bounce: true, rate: 2 })]);
  const hot = { cpu: .92, heat: .7 };
  const hits = (rate, miss) => [fl('ua ac', { bounce: true, rate }), fl('ad', { bounce: true, rate: miss, kind: 'slow' })];

  const s1 = mk({ db: { ...hot, tags: [tg('92% CPU', 'red', 'alert')] }, f: [fl('ua ad', { bounce: true, rate: 3, kind: 'slow', hold: .6 })] });
  const s2 = mk({ db: hot, extra: { p: panel(6, 18, 'Reads in the last minute', ['product 17   ×  9,412', 'product 3    ×  8,860', 'home page    × 12,004', '… 1,000 others × ~ 20', '# a few keys get most reads'], { dx: 50, dy: -60, icon: 'trendingUp' }) }, f: [fl('ua ad', { bounce: true, rate: 3, kind: 'slow', hold: .6 })] });
  const s3 = mk({ cache: { tags: [tg('80% hits', 'amber', 'zap')] }, db: { cpu: .25 }, f: hits(2.4, .5) });
  const s4 = mk({ cache: { tags: [tg('95% hits', 'green', 'zap')] }, db: { cpu: .08 }, f: hits(3, .15) });
  const s5 = mk({ cache: { tags: [tg('price: $20', 'red', 'alert')] }, db: { cpu: .08, tags: [tg('price: $25', 'green', 'check')] }, extra: { admin: laptop(-8, 18, 'Admin') }, links: { ed: ln('admin', 'db', { label: 'price → $25' }) },
    f: [fl('ua ac', { bounce: true, rate: 2.4 }), fl('ed', { kind: 'write', rate: .5 })] });
  const s6 = mk({ cache: { tags: [tg('TTL 60 s', 'gray', 'timer')] }, db: { cpu: .09, tags: [tg('price: $25', 'green', 'check')] }, extra: { admin: laptop(-8, 18, 'Admin') }, links: { ed: ln('admin', 'db') },
    f: [fl('ua ac', { bounce: true, rate: 2.4 }), fl('ed', { kind: 'write', rate: .4 }), fl('ac', { kind: 'kill', rate: .4, delay: .8 })] });
  const s7 = mk({ cache: { tags: [tg('full · evict least recently used', 'amber', 'layers')] }, db: { cpu: .12 }, f: hits(3, .25) });
  const s8 = mk({ cache: { tags: [tg('product 17 expired', 'red', 'timer')] }, db: { ...hot, cpu: 1, tags: [tg('1,000 identical queries', 'red', 'alert')] }, f: [fl('ua ad', { bounce: true, rate: 5, kind: 'slow', hold: .5 })] });
  const s9 = mk({ cache: { tags: [tg('one refill, others wait', 'green', 'lock')] }, db: { cpu: .09 }, f: [fl('ua ac', { bounce: true, rate: 3 }), fl('ad', { bounce: true, kind: 'write', rate: .2 })] });
  const s10 = mk({ cache: { tags: [tg('miss: id 99999 not found', 'red', 'alert')] }, db: { cpu: .85, heat: .5 }, extra: { bot: laptop(-8, 2, 'Scraper', { labelIcon: 'bot' }) }, links: { ba: ln('bot', 'app') },
    f: [fl('ua ac', { bounce: true, rate: 1.5 }), fl('ba ad', { bounce: true, kind: 'slow', rate: 2.5 })] });
  const s11 = mk({ cache: { tags: [tg('Bloom filter: “definitely not”', 'green', 'filter')] }, db: { cpu: .09 }, extra: { bot: laptop(-8, 2, 'Scraper', { labelIcon: 'bot' }) }, links: { ba: ln('bot', 'app') },
    f: [fl('ua ac', { bounce: true, rate: 2 }), fl('ba', { kind: 'fail', rate: 2 })] });
  const s12 = scene({
    you: laptop(0, 0, 'Browser', { tags: [tg('browser cache', 'gray', 'laptop')] }),
    cdn: box(0, 8, { color: 'teal', glyph: 'cloud', label: 'CDN', w: 1.8, h: 1.4 }),
    app: box(0, 15, { color: 'blue', label: 'App' }),
    cache: box(7, 17, { color: 'orange', glyph: 'zap', label: 'Cache', w: 1.7, h: 1.3 }),
    db: dbx(0, 23, { label: 'Database', tags: [tg('buffer pool', 'violet', 'layers')] })
  }, { yc: ln('you', 'cdn', { heads: 'both' }), ca: ln('cdn', 'app', { heads: 'both' }), ak: ln('app', 'cache', { heads: 'both' }), ad: ln('app', 'db', { heads: 'both' }) },
  [fl('yc', { bounce: true, rate: 1.5 }), fl('yc ca', { bounce: true, rate: .5 }), fl('ak', { bounce: true, rate: .5 }), fl('ad', { bounce: true, rate: .2 })]);
  const s13 = mk({ cache: { tags: [tg('95% hits', 'green', 'zap')] }, db: { cpu: .09 }, f: hits(3, .15), extra: { p: panel(-8, 18, 'Cache checklist', ['what to cache: hot reads', 'how long: TTL', 'when data changes: invalidate', 'when full: evict (LRU)', 'popular expiry: one refill', 'missing keys: Bloom filter'], { dx: -200, dy: -30, icon: 'zap' }) } });

  defineLesson('caching', {
    summary: 'Keep the answers people ask for most somewhere much faster than the database, and handle the ways that can go wrong.',
    minutes: 14, level: 'beginner',
    metrics: ['p95', 'hitRate', 'dbLoad', 'fresh'],
    legend: ['req', 'res', ['slow', 'cache miss'], ['write', 'cache fill / write'], 'kill'],
    goals: [['Why a few keys get most of the reads', 1], ['How a cache in front of the database cuts load', 2], ['What hit rate means and why it matters', 3], ['How to keep cached data from going stale', 5], ['How to survive eviction and stampedes', 6]],
    steps: [
      { s: 'DB melts', c: 'problem', t: 'The database is the bottleneck', sc: s1,
        b: ['The app servers scale out nicely now, but they all read from one database. It sits at 92% CPU and every page waits on it.', 'Adding more app servers only sends it more queries.'],
        ch: ['~ Database 92% busy'], m: { p95: 450, hitRate: 0, dbLoad: 92, fresh: 'fresh' } },
      { s: 'Same reads', c: 'insight', t: 'The same few things, over and over', sc: s2,
        b: ['Look at what is being read and a pattern appears: the home page and a handful of popular products account for most queries.', 'The database works out the same answer thousands of times a minute.'],
        co: ['insight', 'Real workloads are skewed. That is what makes caching so effective.'],
        m: { p95: 450, hitRate: 0, dbLoad: 92, fresh: 'fresh' } },
      { s: 'Add cache', c: 'solution', t: 'Add a cache', sc: s3,
        b: ['Put an in-memory <b>cache</b> beside the app. To read a product, the app checks the cache first. On a <b>hit</b> it answers immediately; on a <b>miss</b> it asks the database and stores the answer for next time.', 'This pattern is called cache-aside.'],
        co: ['tip', 'Memory reads take well under a millisecond; a database query often takes several.'],
        ch: ['+ Cache', '~ Read cache first, database on a miss'], m: { p95: 40, hitRate: 80, dbLoad: 25, fresh: 'fresh' } },
      { s: 'Hit rate', c: 'technique', t: 'Hit rate is everything', sc: s4,
        b: ['As the cache warms up, 95 of every 100 reads are answered from memory. Only 5 reach the database.', 'Going from 80% to 95% hits cuts database reads from 20 to 5 per hundred: four times less work.'],
        co: ['tip', 'Watch the miss rate, not the hit rate. Each extra percent of hits removes a big share of what is left.'],
        ch: ['~ Hit rate 80% → 95%'], m: { p95: 25, hitRate: 95, dbLoad: 8, fresh: 'fresh' } },
      { s: 'Stale', c: 'problem', t: 'The cache shows an old price', sc: s5,
        b: ['An admin changes a price from $20 to $25 in the database. The cache still holds $20 and happily keeps serving it.', 'Customers see one price and are charged another.'],
        co: ['warn', 'A cache is a copy. Every copy can drift from the original.'],
        ch: ['~ Database: $20 → $25', '! Cache still says $20'], m: { p95: 25, hitRate: 95, dbLoad: 8, fresh: 'stale' } },
      { s: 'Invalidate', c: 'solution', t: 'Expire and invalidate', sc: s6,
        b: ['Two tools keep copies honest. A <b>TTL</b> makes every entry expire after, say, 60 seconds. And when data changes, the app <b>deletes</b> the cached entry so the next read fetches the new value.', 'Together they bound how stale anything can be.'],
        co: ['tip', 'Delete the key rather than writing the new value into the cache; it avoids races between two concurrent updates.'],
        ch: ['+ TTL 60 s', '+ Delete key on write'], m: { p95: 26, hitRate: 94, dbLoad: 9, fresh: 'fresh' } },
      { s: 'Eviction', c: 'tradeoff', t: 'When the cache is full', sc: s7,
        b: ['Memory is limited. When the cache fills up, something must go. A common rule is <b>LRU</b>: evict whatever was used least recently.', 'Hot items stay, rare ones get pushed out and the hit rate dips slightly.'],
        co: ['insight', 'Cache size is a trade-off between memory cost and hit rate. Napkin maths on the hot set tells you roughly how much you need.'],
        ch: ['+ LRU eviction'], m: { p95: 30, hitRate: 92, dbLoad: 12, fresh: 'fresh' } },
      { s: 'Stampede', c: 'problem', t: 'A cache stampede', sc: s8,
        b: ['The entry for the most popular product expires. In the next instant a thousand requests all miss and all send the same query to the database.', 'It is overwhelmed by one item.'],
        co: ['warn', 'Expiring a hot key is like opening a dam. The moment of the miss is the most dangerous one.'],
        ch: ['− Hot key expired', '+ 1,000 identical queries'], m: { p95: 1400, hitRate: 40, dbLoad: 100, fresh: 'fresh' } },
      { s: 'One fetch', c: 'solution', t: 'Let one request refill it', sc: s9,
        b: ['Make the first miss take a short lock and refill the entry. The other requests wait a moment, or briefly serve the old value, instead of all hitting the database.', 'One query instead of a thousand.'],
        co: ['tip', 'Adding a little random jitter to TTLs stops many keys from expiring at the same moment.'],
        ch: ['+ Single refill per key'], m: { p95: 30, hitRate: 97, dbLoad: 9, fresh: 'fresh' } },
      { s: 'Missing keys', c: 'problem', t: 'Requests for things that do not exist', sc: s10,
        b: ['A scraper requests product ids that do not exist. There is nothing to cache, so every request misses and goes straight to the database.', 'The cache gives no protection at all against this traffic.'],
        ch: ['+ Scraper requests unknown ids'], m: { p95: 520, hitRate: 50, dbLoad: 85, fresh: 'fresh' } },
      { s: 'Bloom filter', c: 'solution', t: 'Remember what does not exist', sc: s11,
        b: ['Cache the “not found” answer for a short time, or keep a <b>Bloom filter</b>: a compact structure that can say “this id definitely does not exist”.', 'Requests for unknown ids are rejected before they reach the database.'],
        co: ['tip', 'A Bloom filter never misses a real item; it occasionally says “maybe” for a missing one, which just costs a normal lookup.'],
        ch: ['+ Bloom filter of known ids'], m: { p95: 28, hitRate: 95, dbLoad: 9, fresh: 'fresh' } },
      { s: 'Layers', c: 'insight', t: 'Caches everywhere', sc: s12,
        b: ['Caching happens at every layer: the browser keeps files, a CDN keeps them near users, the app keeps hot data in memory, and the database keeps hot pages in RAM.', 'Each layer that answers saves every layer behind it.'],
        m: { p95: 25, hitRate: 95, dbLoad: 8, fresh: 'fresh' } },
      { s: 'Recap', c: 'recap', t: 'Caching in short', sc: s13,
        b: ['<ul class="takeaways"><li>Skewed reads make caches very effective.</li><li>Cache-aside: check the cache, fall back to the database, store the answer.</li><li>Use TTLs and delete on write to limit staleness.</li><li>Protect hot keys from stampedes with a single refill.</li><li>Block lookups for missing keys with a short negative cache or a Bloom filter.</li></ul>'],
        co: ['next', 'Next: content delivery networks, caches spread around the world.'],
        m: { p95: 25, hitRate: 95, dbLoad: 8, fresh: 'fresh' } }
    ]
  });
})();

// ---------- Content Delivery ----------
(() => {
  const mk = (o = {}) => scene({
    eu: zone(-5, -4, 5, 6, 'London', 'blue'),
    au: zone(-5, 18, 5, 28, 'Sydney', 'violet'),
    lon: laptop(0, 1, 'London users'),
    syd: laptop(0, 23, 'Sydney users'),
    origin: box(13, 12, { color: 'blue', label: 'Origin', sub: 'Virginia', cpu: o.originCpu ?? .3, ...(o.origin || {}) }),
    ...(o.edges ? {
      e1: box(-1, 5, { scale: .62, color: 'teal', glyph: 'cloud', label: 'Edge', ...(o.e1 || {}) }),
      e2: box(-1, 18.8, { scale: .62, color: 'teal', glyph: 'cloud', label: 'Edge', ...(o.e2 || {}) })
    } : {}),
    ...(o.extra || {})
  }, o.edges ? {
    l1: ln('lon', 'e1', { heads: 'both' }), l2: ln('syd', 'e2', { heads: 'both' }),
    o1: ln('e1', 'origin', { heads: 'both', style: 'dashed' }), o2: ln('e2', 'origin', { heads: 'both', style: 'dashed' }), ...(o.links || {})
  } : {
    lo: ln('lon', 'origin', { heads: 'both', label: '80 ms' }), so: ln('syd', 'origin', { heads: 'both', label: '210 ms', labelTone: 'amber' })
  }, o.f);

  const s1 = mk({ originCpu: .9, origin: { heat: .5 }, f: [fl('lo', { bounce: true, rate: 1, speed: .7 }), fl('so', { bounce: true, rate: 1, speed: .4, kind: 'slow', back: 'res' })] });
  const s2 = mk({ originCpu: .9, origin: { heat: .5, tags: [tg('logo.png sent 9,000× / s', 'amber', 'image')] }, f: [fl('lo', { bounce: true, rate: 1.5, speed: .7 }), fl('so', { bounce: true, rate: 1.5, speed: .4 })] });
  const edgesUp = [fl('l1', { bounce: true, rate: 1.5 }), fl('l2', { bounce: true, rate: 1.5 }), fl('o1', { bounce: true, rate: .2, kind: 'slow' }), fl('o2', { bounce: true, rate: .2, kind: 'slow' })];
  const s3 = mk({ edges: true, originCpu: .12, e1: { tags: [tg('90% hits', 'green', 'zap')] }, e2: { tags: [tg('90% hits', 'green', 'zap')] }, f: edgesUp });
  const s4 = mk({ edges: true, originCpu: .3, e2: { tags: [tg('cold: empty', 'amber', 'hourglass')] }, f: [fl('l1', { bounce: true, rate: 1.5 }), fl('l2 o2', { bounce: true, rate: 1, kind: 'slow', speed: .5 })] });
  const s5 = mk({ edges: true, originCpu: .12, origin: { tags: [tg('logo.png updated', 'green', 'image')] }, e1: { tags: [tg('old logo.png', 'red', 'alert')] }, e2: { tags: [tg('old logo.png', 'red', 'alert')] }, f: edgesUp });
  const s6 = mk({ edges: true, originCpu: .1, origin: { tags: [tg('logo.3f9a.png', 'green', 'hash')] }, e1: { tags: [tg('cache 1 year', 'green', 'timer')] }, e2: { tags: [tg('cache 1 year', 'green', 'timer')] }, f: edgesUp });
  const s7 = mk({ edges: true, originCpu: .14, e1: { tags: [tg('97% hits', 'green', 'zap')] }, e2: { tags: [tg('97% hits', 'green', 'zap')] }, extra: { spike: note(-6, 12, 'traffic × 10', { tone: 'amber', icon: 'trendingUp', z: 2 }) },
    f: [fl('l1', { bounce: true, rate: 4 }), fl('l2', { bounce: true, rate: 4 }), fl('o1', { bounce: true, rate: .2, kind: 'slow' })] });
  const s8 = mk({ edges: true, originCpu: .3, e1: { tags: [tg('pass through: /account', 'violet', 'user')] },
    f: [fl('l1', { bounce: true, rate: 1.3 }), fl('l1 o1', { bounce: true, rate: .6, kind: 'mine', speed: .6 }), fl('l2', { bounce: true, rate: 1.3 })] });
  const s9 = mk({ edges: true, originCpu: .04, extra: { sh: box(7, 12, { scale: .7, color: 'teal', glyph: 'shield', label: 'Shield' }) },
    links: { o1: ln('e1', 'sh', { heads: 'both', style: 'dashed' }), o2: ln('e2', 'sh', { heads: 'both', style: 'dashed' }), so: ln('sh', 'origin', { heads: 'both' }) },
    f: [fl('l1', { bounce: true, rate: 1.5 }), fl('l2', { bounce: true, rate: 1.5 }), fl('o1', { bounce: true, rate: .25 }), fl('o2', { bounce: true, rate: .25 }), fl('so', { bounce: true, rate: .1, kind: 'slow' })] });
  const s10 = mk({ edges: true, originCpu: .1, e1: { tags: [tg('96% hits', 'green', 'zap')] }, e2: { tags: [tg('96% hits', 'green', 'zap')] }, f: edgesUp,
    extra: { p: panel(14, 2, 'CDN rules of thumb', ['static, shared files → CDN', 'versioned names, cache for a year', 'personal pages → origin', 'origin shield for the misses'], { dx: 30, dy: -90, icon: 'cloud' }) } });

  defineLesson('content-delivery', {
    summary: 'Serve files from servers near your users instead of one distant origin, and keep them fresh when they change.',
    minutes: 10, level: 'beginner',
    metrics: ['lon', 'syd', 'origin', 'hitRate'],
    legend: ['req', 'res', ['slow', 'edge miss → origin'], ['mine', 'personal page']],
    goals: [['Why distance makes far-away users slow', 0], ['How edge servers cache files near users', 2], ['How versioned file names make updates instant', 5], ['Why a CDN absorbs traffic spikes', 6], ['What should not be cached at the edge', 7]],
    steps: [
      { s: 'Far away', c: 'problem', t: 'One origin, users everywhere', sc: s1,
        b: ['Every file comes from one origin server in Virginia. London users wait about 80 ms per round trip; Sydney users about 210 ms.', 'The origin also sends every byte itself: 9,000 file requests a second.'],
        ch: ['~ All files from the origin'], m: { lon: 80, syd: 210, origin: 9000, hitRate: 0 } },
      { s: 'Same bytes', c: 'insight', t: 'Everyone downloads the same files', sc: s2,
        b: ['Most of those requests are for the same logo, stylesheet and scripts. Every user gets identical bytes.', 'Identical bytes can be copied anywhere and served by anyone.'],
        co: ['insight', 'Static, shared content is the easiest thing in the world to cache.'],
        m: { lon: 80, syd: 210, origin: 9000, hitRate: 0 } },
      { s: 'Edges', c: 'solution', t: 'Edge servers near users', sc: s3,
        b: ['A <b>CDN</b> runs cache servers, called edges, in hundreds of cities. DNS sends each user to a nearby edge.', 'The edge serves files it already has and asks the origin only for the ones it does not.'],
        co: ['tip', 'Latency drops because the round trip is short; origin load drops because edges answer most requests.'],
        ch: ['+ Edge in London', '+ Edge in Sydney'], m: { lon: 12, syd: 15, origin: 900, hitRate: 90 } },
      { s: 'Cold edge', c: 'problem', t: 'A cold edge', sc: s4,
        b: ['A new edge in Sydney starts empty. Its first requests all miss and travel to the origin, so Sydney users briefly see the old slow times.', 'Each edge must fill up separately.'],
        co: ['tip', 'A CDN is fastest for popular files. Rarely requested files may never stay warm at every edge.'],
        ch: ['~ Sydney edge empty'], m: { lon: 12, syd: 95, origin: 2400, hitRate: 70 } },
      { s: 'Old files', c: 'problem', t: 'Updated file, old copies', sc: s5,
        b: ['You ship a new logo. The edges hold the old one until their copies expire, possibly for hours, and different users see different logos.', 'Purging every edge is slow and easy to forget.'],
        ch: ['~ New logo at origin', '! Old logo at the edges'], m: { lon: 12, syd: 15, origin: 900, hitRate: 90 } },
      { s: 'Versioning', c: 'solution', t: 'Give every version a new name', sc: s6,
        b: ['Put a fingerprint of the file’s content in its name: <code>logo.3f9a.png</code>. When the logo changes, so does the name, and the page links to the new one.', 'Edges can cache each name for a year, because that name will never mean anything else.'],
        co: ['tip', 'Only the HTML page needs a short cache time, and it points at the right versioned files.'],
        ch: ['~ logo.png → logo.3f9a.png', '~ Cache time: 1 year'], m: { lon: 12, syd: 15, origin: 900, hitRate: 96 } },
      { s: 'Spike', c: 'insight', t: 'Spikes land on the edges', sc: s7,
        b: ['A launch sends ten times the usual traffic. Almost all of it is for cached files, so the edges absorb it and the origin barely notices.', 'The CDN is shared by many customers and built for exactly this.'],
        ch: ['~ Traffic × 10'], m: { lon: 14, syd: 18, origin: 1100, hitRate: 97 } },
      { s: 'Private', c: 'problem', t: 'Not everything can be cached', sc: s8,
        b: ['Account pages, shopping baskets and anything personal differ per user. Caching them at the edge could show one user another’s data.', 'These requests pass through to the origin, marked <code>private</code>.'],
        co: ['warn', 'Be careful with cache headers on personal pages. A misconfigured CDN is a classic data leak.'],
        ch: ['+ /account passes through to origin'], m: { lon: 12, syd: 15, origin: 1400, hitRate: 88 } },
      { s: 'Shield', c: 'technique', t: 'An origin shield', sc: s9,
        b: ['With hundreds of edges, each miss can reach the origin separately. An <b>origin shield</b> is one middle cache layer that all edges ask first.', 'A file is fetched from the origin once, not once per edge.'],
        ch: ['+ Origin shield'], m: { lon: 12, syd: 15, origin: 120, hitRate: 98 } },
      { s: 'Recap', c: 'recap', t: 'Content delivery in short', sc: s10,
        b: ['<ul class="takeaways"><li>Edges near users cut latency and origin load.</li><li>New or rare files start cold at each edge.</li><li>Versioned file names make updates instant and caching safe.</li><li>Personal responses go to the origin.</li><li>A shield layer protects the origin from many edges’ misses.</li></ul>'],
        co: ['next', 'Next chapter: data and storage, starting with how to choose a database.'],
        m: { lon: 12, syd: 15, origin: 900, hitRate: 96 } }
    ]
  });
})();
