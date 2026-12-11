// ==========================================
// CHAPTER 7 — SECURITY
// ==========================================

// ---------- Authentication ----------
(() => {
  const P = (title, lines, icon) => panel(10, 6, title, lines, { dx: 40, dy: -60, icon: icon || 'key' });
  const mk = (o = {}) => scene({
    u: laptop(0, 0, 'Alice', o.u || {}),
    ...(o.attacker ? { bad: box(-8, 2, { scale: .6, color: 'red', glyph: 'bot', label: 'Attacker' }) } : {}),
    api: box(0, 9, { color: 'blue', glyph: 'lock', label: 'Login service', ...(o.api || {}) }),
    db: dbx(0, 18, { label: 'Users table', labelBelow: true, ...(o.db || {}) }),
    ...(o.extra || {})
  }, { ua: ln('u', 'api', { heads: 'both', label: o.label }), ad: ln('api', 'db', { heads: 'both' }), ...(o.attacker ? { ba: ln('bad', 'api', { heads: 'both' }) } : {}), ...(o.links || {}) },
  o.f || [fl('ua ad', { bounce: true, rate: .6 })]);
  const s1 = mk({ label: 'alice@mail.com + password', extra: { p: P('Authentication', ['who are you?', 'prove it:', '  something you know (password)', '  something you have (phone, key)', '  something you are (fingerprint)'], 'user') } });
  const s2 = mk({ db: { tags: [tg('password: hunter2', 'red', 'eye')] }, extra: { p: P('Stored as typed', ['alice   hunter2', 'bob     sunshine1', '! one leak exposes everyone', '! people reuse passwords elsewhere'], 'alert') } });
  const s3 = mk({ db: { tags: [tg('bcrypt hash + salt', 'green', 'lock')] }, extra: { p: P('Slow, salted hashes', ['store hash(password + salt)', 'salt: random, per user', 'use bcrypt, scrypt or Argon2', '+ deliberately slow: ~100 ms', '+ a leak gives nothing usable'], 'lock') } });
  const s4 = mk({ attacker: true, label: 'correct password', db: { tags: [tg('bcrypt hash + salt', 'green', 'lock')] }, extra: { n: note(-10, 9, 'passwords leaked from other sites', { tone: 'red', icon: 'bot', z: 2 }) },
    f: [fl('ba ad', { kind: 'attack', rate: 3, bounce: true }), fl('ua ad', { bounce: true, rate: .4 })] });
  const s5 = mk({ attacker: true, extra: { ph: phone(8, 2, 'Alice’s phone'), n: note(-10, 9, 'password alone is not enough', { tone: 'green', icon: 'shield', z: 2 }) }, links: { pa: ln('ph', 'api', { heads: 'both', label: 'code 481 207' }) },
    f: [fl('ba', { kind: 'attack', rate: 3, bounce: true, back: 'fail' }), fl('ua', { bounce: true, rate: .4 }), fl('pa', { kind: 'push', rate: .4, delay: .5, bounce: true })] });
  const s6 = mk({ api: { tags: [tg('session: 9f2c → Alice', 'violet', 'key')] }, label: 'cookie: session=9f2c', extra: { st: box(8, 15, { scale: .6, color: 'red', glyph: 'database', label: 'Sessions' }) }, links: { as: ln('api', 'st', { heads: 'both' }) },
    f: [fl('ua', { bounce: true, rate: .8 }), fl('as', { bounce: true, rate: .8, delay: .3 })] });
  const s7 = mk({ label: 'Authorization: Bearer eyJ…', api: { label: 'API', glyph: 'server', tags: [tg('checks signature, no lookup', 'green', 'check')] },
    extra: { p: P('Signed token (JWT)', ['{ "sub": "alice",', '  "exp": "10:15" }', '+ signature from the server’s key', '+ any service can verify it', '! cannot easily be revoked early'], 'key') }, f: [fl('ua', { bounce: true, rate: .8 })] });
  const s8 = mk({ label: 'access: 15 min · refresh: 30 days', api: { label: 'API', glyph: 'server' }, extra: { p: P('Two tokens', ['access token: short-lived, sent always', 'refresh token: long-lived, sent rarely', 'refresh → new access token', '+ logout: revoke the refresh token', '+ a stolen access token expires soon'], 'refresh') } });
  const s9 = mk({ u: {}, label: 'Log in with Google', api: { label: 'Shop', glyph: 'cart' }, extra: { idp: box(10, 6, { color: 'green', glyph: 'shield', label: 'Identity provider', w: 1.9, h: 1.4 }) },
    links: { ui: ln('u', 'idp', { heads: 'both', label: '1. sign in there' }), ia: ln('idp', 'api', { label: '2. signed ID token' }) },
    f: [fl('ui', { bounce: true, rate: .4 }), fl('ia', { kind: 'push', rate: .4, delay: .7 }), fl('ua', { bounce: true, rate: .4, delay: 1.2 })] });
  const s10 = mk({ extra: { p: P('Passkeys', ['phone or laptop holds a private key', 'site stores only the public key', 'unlock with fingerprint or PIN', '+ nothing to phish or leak', '+ tied to the real website'], 'smartphone') }, db: { tags: [tg('public keys only', 'green', 'key')] } });
  const s11 = mk({ label: 'login', api: { tags: [tg('5 tries / min / account', 'amber', 'gauge')] }, extra: { p: P('Careful details', ['same error for wrong user or password', 'rate-limit and lock out guessing', 'notify about new-device logins', 'secure, httpOnly cookies', 'HTTPS everywhere'], 'shield') } });
  const s12 = ext(s5, { e: { n: null, p: P('Authentication', ['never store plain passwords', 'slow, salted hashes', 'add a second factor', 'sessions or short-lived tokens', 'refresh tokens to revoke', 'passkeys and SSO where possible'], 'lock') } });

  defineLesson('authentication', {
    summary: 'Check that users really are who they say they are, store their secrets safely, and keep them signed in.',
    minutes: 13, level: 'intermediate',
    metrics: ['leak', 'stuffing', 'mfa'],
    legend: ['req', 'res', ['attack', 'attacker'], ['push', 'code / token'], 'fail'],
    goals: [['Why passwords must never be stored as typed', 1], ['How slow, salted hashes protect leaks', 2], ['How a second factor stops stolen passwords', 4], ['Sessions versus signed tokens', 5], ['How single sign-on and passkeys work', 8]],
    steps: [
      { s: 'Who?', c: 'setup', t: 'Proving who you are', sc: s1,
        b: ['<b>Authentication</b> answers “who are you?”. Users prove it with something they know, something they have, or something they are.', 'Most systems start with an email and password.'],
        m: { leak: '—', stuffing: '—', mfa: 'no' } },
      { s: 'Plain text', c: 'problem', t: 'Storing passwords as typed', sc: s2,
        b: ['If passwords are stored as typed, anyone who sees the table, through a leak, a backup or a curious employee, has every user’s password.', 'Because people reuse passwords, it also opens their email and bank.'],
        m: { leak: 'all passwords', stuffing: '—', mfa: 'no' } },
      { s: 'Hashing', c: 'solution', t: 'Slow, salted hashes', sc: s3,
        b: ['Store only a <b>hash</b>: a one-way fingerprint of the password. On login, hash what was typed and compare.', 'Add a random <b>salt</b> per user so equal passwords look different, and use a deliberately slow algorithm so guessing billions of passwords is impractical.'],
        co: ['warn', 'Never use fast hashes such as MD5 or SHA-256 alone for passwords.'],
        ch: ['~ Passwords → bcrypt hashes'], m: { leak: 'nothing usable', stuffing: '—', mfa: 'no' } },
      { s: 'Stuffing', c: 'problem', t: 'Stolen passwords from elsewhere', sc: s4,
        b: ['Attackers take billions of email/password pairs leaked from other sites and try them on yours. Where people reused passwords, the login is genuinely correct.', 'Hashing cannot help: the password is right.'],
        m: { leak: 'nothing usable', stuffing: 2, mfa: 'no' } },
      { s: 'Second factor', c: 'solution', t: 'A second factor', sc: s5,
        b: ['With <b>multi-factor authentication</b>, a correct password is not enough: the user must also enter a code from their phone or touch a security key.', 'Stolen passwords alone stop working.'],
        ch: ['+ Second factor'], m: { leak: 'nothing usable', stuffing: 0, mfa: 'yes' } },
      { s: 'Sessions', c: 'technique', t: 'Staying logged in', sc: s6,
        b: ['After login, the server creates a <b>session</b>: a random id stored server-side and sent to the browser as a cookie. Each request carries the cookie; the server looks it up.', 'Logout simply deletes the session.'],
        ch: ['+ Session store'], m: { leak: 'nothing usable', stuffing: 0, mfa: 'yes' } },
      { s: 'Tokens', c: 'technique', t: 'Signed tokens', sc: s7,
        b: ['Alternatively the server issues a signed <b>token</b> (such as a JWT) stating who the user is and when it expires. Any service with the key can verify it without a lookup.', 'But a token stays valid until it expires, even after logout.'],
        co: ['tip', 'Never put secrets in a token: anyone holding it can read its contents.'],
        m: { leak: 'nothing usable', stuffing: 0, mfa: 'yes' } },
      { s: 'Refresh', c: 'technique', t: 'Short access, long refresh', sc: s8,
        b: ['Use a short-lived access token (minutes) together with a long-lived refresh token that is sent only to get new access tokens.', 'Logging out revokes the refresh token; a stolen access token soon expires.'],
        m: { leak: 'nothing usable', stuffing: 0, mfa: 'yes' } },
      { s: 'SSO', c: 'technique', t: 'Single sign-on', sc: s9,
        b: ['With <b>single sign-on</b> (OpenID Connect), users log in at an identity provider such as Google or their company. Your app receives a signed statement of who they are.', 'You never handle the password at all.'],
        m: { leak: 'nothing stored', stuffing: 0, mfa: 'via provider' } },
      { s: 'Passkeys', c: 'insight', t: 'Passkeys', sc: s10,
        b: ['<b>Passkeys</b> replace passwords with a key pair. The private key never leaves the user’s device; the site stores only the public key.', 'There is nothing to phish, guess or leak.'],
        m: { leak: 'nothing usable', stuffing: 0, mfa: 'built in' } },
      { s: 'Details', c: 'technique', t: 'The details matter', sc: s11,
        b: ['Give the same error for an unknown user and a wrong password. Rate-limit login attempts per account. Warn users about logins from new devices.', 'Mark cookies secure and HTTP-only, and use HTTPS everywhere.'],
        m: { leak: 'nothing usable', stuffing: 0, mfa: 'yes' } },
      { s: 'Recap', c: 'recap', t: 'Authentication in short', sc: s12,
        b: ['<ul class="takeaways"><li>Never store plain passwords; use slow, salted hashes.</li><li>Add a second factor against stolen passwords.</li><li>Sessions are easy to revoke; tokens avoid lookups.</li><li>Pair short access tokens with refresh tokens.</li><li>Prefer SSO and passkeys where you can.</li></ul>'],
        co: ['next', 'Next: authorization, deciding what a signed-in user may do.'],
        m: { leak: 'nothing usable', stuffing: 0, mfa: 'yes' } }
    ]
  });
})();

// ---------- Authorization ----------
(() => {
  const P = (title, lines, icon) => panel(10, 6, title, lines, { dx: 40, dy: -60, icon: icon || 'shield' });
  const mk = (o = {}) => scene({
    u: laptop(0, 0, o.who || 'Bob', o.u || {}),
    api: box(0, 9, { color: 'blue', label: 'API', ...(o.api || {}) }),
    db: dbx(0, 18, { label: 'Invoices', labelBelow: true, ...(o.db || {}) }),
    ...(o.extra || {})
  }, { ua: ln('u', 'api', { heads: 'both', label: o.label }), ad: ln('api', 'db', { heads: 'both' }), ...(o.links || {}) }, o.f || [fl('ua ad', { bounce: true, rate: .6 })]);
  const s1 = mk({ label: 'GET /invoices/1041', extra: { p: P('Two questions', ['authentication: who are you?', '  → Bob, logged in', 'authorization: may you do this?', '  → is invoice 1041 Bob’s?'], 'shield') } });
  const s2 = mk({ label: 'GET /invoices/1042', db: { tags: [tg('1042 belongs to Alice', 'red', 'eye')] }, api: { tags: [tg('only checks “logged in”', 'red', 'alert')] } });
  const s3 = mk({ label: 'GET /invoices/1042', api: { tags: [tg('owner == Bob? no → 404', 'green', 'shield')] }, f: [fl('ua', { bounce: true, rate: .6, back: 'fail' })] });
  const s4 = mk({ api: { tags: [tg('check on every endpoint', 'amber', 'shield')] }, extra: { p: P('Missed checks', ['/invoices/:id        ✓', '/invoices/:id/pdf    ✗ forgot', '/export?ids=…        ✗ forgot', '# one missed check is a leak', '+ test that others are refused'], 'bug') } });
  const s5 = mk({ who: 'Carol (manager)', api: { tags: [tg('role: manager', 'violet', 'users')] }, extra: { p: P('Roles (RBAC)', ['viewer:  read invoices', 'editor:  + create, edit', 'manager: + approve, refund', 'admin:   + manage users', '+ assign roles, not permissions'], 'users') } });
  const s6 = mk({ who: 'Carol (manager)', api: { tags: [tg('manager, but of team B', 'red', 'alert')] }, extra: { p: P('Roles are not enough', ['Carol may approve refunds…', '…for her own team only', '…up to €1,000', '…during working hours'], 'scale') } });
  const s7 = mk({ who: 'Carol (manager)', api: { tags: [tg('policy: allow', 'green', 'check')] }, extra: { p: P('Attributes (ABAC)', ['allow approve if', '  user.role = manager', '  and user.team = invoice.team', '  and invoice.total ≤ 1000', '+ rules over user, resource, context'], 'filter') } });
  const s8 = mk({ who: 'Dan (viewer)', api: { tags: [tg('shared with Dan → allow', 'green', 'git')] }, extra: { p: P('Relationships', ['doc 17 ─owner→ Alice', 'doc 17 ─in→ folder Q3', 'folder Q3 ─shared→ Dan', '+ Dan can view doc 17', '# like Google Docs sharing'], 'git') } });
  const pdp = { pdp: box(9, 13, { scale: .65, color: 'violet', glyph: 'book', label: 'Policy service' }) };
  const s9 = scene({ u: laptop(0, 0, 'Bob'), api: box(0, 9, { color: 'blue', label: 'Invoices API' }), api2: box(-8, 12, { scale: .65, color: 'teal', label: 'Reports' }), ...pdp, db: dbx(0, 18, { label: 'Invoices', labelBelow: true }) },
    { ua: ln('u', 'api', { heads: 'both' }), ap: ln('api', 'pdp', { heads: 'both', label: 'may Bob read 1041?' }), rp: ln('api2', 'pdp', { heads: 'both', style: 'dashed' }), ad: ln('api', 'db', { heads: 'both' }) },
    [fl('ua', { bounce: true, rate: .5 }), fl('ap', { bounce: true, rate: .5, delay: .3 }), fl('ad', { bounce: true, rate: .5, delay: .8 })]);
  const s10 = scene({ ord: box(0, 0, { color: 'blue', glyph: 'cart', label: 'Orders' }), db1: dbx(-6, 9, { label: 'Orders DB', labelBelow: true, scale: .8 }), db2: dbx(6, 10, { label: 'Payroll DB', labelBelow: true, scale: .8, tags: [tg('Orders can read this!', 'red', 'alert')] }), bk: dbx(0, 15, { label: 'Backups', labelBelow: true, scale: .8, color: 'gray' }) },
    { a: ln('ord', 'db1', { heads: 'both' }), b: ln('ord', 'db2', { heads: 'both', tone: 'red' }), c: ln('ord', 'bk', { heads: 'both', tone: 'red' }) }, [fl('a', { bounce: true, rate: .6 })]);
  s10.entities.p = panel(12, 0, 'One key for everything', ['! a bug or breach in Orders', '  exposes payroll and backups'], { dx: 40, dy: -50, icon: 'key' });
  const s11 = ext(s10, { e: { db2: dbx(6, 10, { label: 'Payroll DB', labelBelow: true, scale: .8 }), p: panel(12, 0, 'Least privilege', ['Orders: read/write orders only', 'no access to payroll or backups', 'short-lived credentials', '+ a breach stays small'], { dx: 40, dy: -50, icon: 'shield' }) }, l: { b: null, c: null } });
  const s12 = mk({ api: { tags: [tg('audit: Carol approved 1041', 'violet', 'fileText')] }, extra: { p: P('Audit trail', ['who did what, when, to what', 'who granted which access', '+ review access regularly', '+ detect misuse later'], 'fileText') } });
  const s13 = ext(s3, { e: { p: P('Authorization', ['check every request, server-side', 'check the object, not just the login', 'roles for broad access', 'attributes and relationships for detail', 'one shared policy service', 'least privilege, audit everything'], 'shield') } });

  defineLesson('authorization', {
    summary: 'Decide what each signed-in user and service is allowed to see and do, and check it on every request.',
    minutes: 13, level: 'intermediate',
    metrics: ['exposed', 'checks', 'privilege'],
    legend: ['req', 'res', 'fail'],
    goals: [['How authorization differs from authentication', 0], ['Why every object access must be checked', 1], ['How roles work and where they fall short', 4], ['How attribute and relationship rules add detail', 6], ['Why services need least privilege too', 9]],
    steps: [
      { s: 'May I?', c: 'setup', t: 'Allowed to do this?', sc: s1,
        b: ['Authentication tells us the user is Bob. <b>Authorization</b> decides whether Bob may do what he is asking: read this invoice, approve this refund.'],
        m: { exposed: '—', checks: 'none', privilege: '—' } },
      { s: 'Change the id', c: 'problem', t: 'Changing a number in the URL', sc: s2,
        b: ['Bob changes <code>/invoices/1041</code> to <code>1042</code>, and sees Alice’s invoice. The API only checked that he was logged in.', 'This is one of the most common real-world security bugs.'],
        m: { exposed: 'yes', checks: 'logged in', privilege: '—' } },
      { s: 'Check owner', c: 'solution', t: 'Check the object', sc: s3,
        b: ['On every request, check that the user may access <b>this specific</b> object: is Bob the owner of invoice 1042? If not, refuse.', 'Return 404 so attackers cannot even learn which ids exist.'],
        ch: ['+ Ownership check'], m: { exposed: 'no', checks: 'per object', privilege: '—' } },
      { s: 'Everywhere', c: 'problem', t: 'Every endpoint, every time', sc: s4,
        b: ['The check was added to the main endpoint, but forgotten on the PDF download and the bulk export. Each forgotten path is a leak.', 'Checks must be impossible to skip, for example built into the shared data-access layer.'],
        co: ['warn', 'Never rely on the user interface hiding a button. Always check on the server.'],
        m: { exposed: 'some', checks: 'per object', privilege: '—' } },
      { s: 'Roles', c: 'technique', t: 'Roles', sc: s5,
        b: ['With <b>role-based access control</b>, permissions are grouped into roles such as viewer, editor and manager, and users are given roles.', 'Simple to understand and to audit.'],
        ch: ['+ Roles'], m: { exposed: 'no', checks: 'roles', privilege: '—' } },
      { s: 'Too coarse', c: 'problem', t: 'Roles are too coarse', sc: s6,
        b: ['Carol is a manager, but may approve refunds only for her own team and up to €1,000. Creating a role for every combination quickly explodes.'],
        m: { exposed: 'some', checks: 'roles', privilege: '—' } },
      { s: 'Attributes', c: 'technique', t: 'Attribute rules', sc: s7,
        b: ['<b>Attribute-based access control</b> writes rules over properties of the user, the resource and the context: role, team, amount, time.', 'One rule replaces many roles.'],
        ch: ['+ Policy rules'], m: { exposed: 'no', checks: 'policies', privilege: '—' } },
      { s: 'Relations', c: 'technique', t: 'Relationship rules', sc: s8,
        b: ['Sharing apps follow chains of relationships: Dan can view the document because it is in a folder shared with him.', 'Systems such as Google’s Zanzibar store and check these relationships at huge scale.'],
        m: { exposed: 'no', checks: 'relationships', privilege: '—' } },
      { s: 'Central', c: 'technique', t: 'One policy service', sc: s9,
        b: ['When many services need the same rules, move decisions into a shared policy service. Services ask “may Bob read invoice 1041?” and enforce the answer.', 'Rules live in one place and can be tested and audited.'],
        m: { exposed: 'no', checks: 'central policy', privilege: '—' } },
      { s: 'Services', c: 'problem', t: 'Services with too much access', sc: s10,
        b: ['Authorization applies to services too. Orders connects with a database account that can read everything, including payroll and backups.', 'A single bug or breach in Orders exposes all of it.'],
        m: { exposed: 'yes', checks: 'central policy', privilege: 'everything' } },
      { s: 'Least privilege', c: 'solution', t: 'Least privilege', sc: s11,
        b: ['Give every user and service only the access it needs, and nothing more. Orders gets its own tables only, with short-lived credentials.', 'When something is breached, the damage stays small.'],
        ch: ['~ Orders: own tables only'], m: { exposed: 'no', checks: 'central policy', privilege: 'least privilege' } },
      { s: 'Audit', c: 'technique', t: 'Keep an audit trail', sc: s12,
        b: ['Log who did what to which object, and who granted which access. Review access regularly and remove what is no longer needed.'],
        m: { exposed: 'no', checks: 'central policy', privilege: 'least privilege' } },
      { s: 'Recap', c: 'recap', t: 'Authorization in short', sc: s13,
        b: ['<ul class="takeaways"><li>Authentication says who; authorization says what.</li><li>Check every object access on the server.</li><li>Roles for broad access, rules for detail.</li><li>Centralise policy decisions.</li><li>Least privilege for people and services; audit it.</li></ul>'],
        co: ['next', 'Next: encryption and secrets, protecting data itself.'],
        m: { exposed: 'no', checks: 'central policy', privilege: 'least privilege' } }
    ]
  });
})();

// ---------- Encryption & Secrets ----------
(() => {
  const P = (title, lines, icon) => panel(10, 6, title, lines, { dx: 40, dy: -60, icon: icon || 'lock' });
  const mk = (o = {}) => scene({
    u: laptop(0, 0, 'Alice'),
    ...(o.eve ? { eve: box(-8, 5, { scale: .55, color: 'red', glyph: 'eye', label: 'Eavesdropper' }) } : {}),
    api: box(0, 9, { color: 'blue', label: 'App', ...(o.api || {}) }),
    db: dbx(0, 18, { label: 'Database', labelBelow: true, ...(o.db || {}) }),
    ...(o.extra || {})
  }, { ua: ln('u', 'api', { heads: 'both', label: o.label, tone: o.uaTone }), ad: ln('api', 'db', { heads: 'both', label: o.adLabel }), ...(o.eve ? { ev: ln('eve', 'u', { style: 'dashed', tone: 'red', label: o.eveLabel }) } : {}), ...(o.links || {}) },
  o.f || [fl('ua ad', { bounce: true, rate: .6 }), ...(o.eve ? [fl('ev', { kind: 'attack', rate: .6, reverse: true })] : [])]);
  const s1 = mk({ eve: true, label: 'card 4111… in plain text', uaTone: 'red', eveLabel: 'reads everything', extra: { n: note(-8, -2, 'café Wi-Fi', { tone: 'amber', icon: 'signal', z: 2 }) } });
  const s2 = mk({ eve: true, label: 'HTTPS (TLS)', eveLabel: 'sees only noise', api: { tags: [tg('certificate: shop.com', 'green', 'lock')] } });
  const s3 = scene({ p: panel(0, 0, 'How TLS works', ['1. server shows a certificate', '   signed by a trusted authority', '2. both sides agree a session key', '   using public-key cryptography', '3. data flows with fast', '   symmetric encryption', '+ private: nobody can read it', '+ authentic: really shop.com'], { dx: -150, dy: -90, icon: 'lock' }) });
  const s4 = mk({ label: 'HTTPS', adLabel: 'plain text inside', api: { tags: [tg('internal traffic unencrypted', 'amber', 'alert')] }, extra: { p: P('Inside the network', ['! “the network is private” is not', '  a security boundary', '+ mutual TLS between services', '+ both sides prove identity', '# zero trust: verify every call'], 'network') } });
  const s5 = mk({ label: 'HTTPS', adLabel: 'mTLS', db: { tags: [tg('stolen backup readable', 'red', 'alert')] }, extra: { bk: dbx(10, 22, { label: 'Backup', labelBelow: true, scale: .7, color: 'gray' }) }, links: { bk: ln('db', 'bk', { style: 'dashed' }) } });
  const s6 = mk({ label: 'HTTPS', adLabel: 'mTLS', db: { tags: [tg('encrypted at rest (AES-256)', 'green', 'lock')] }, extra: { bk: dbx(10, 22, { label: 'Backup', labelBelow: true, scale: .7, color: 'gray', tags: [tg('encrypted', 'green', 'lock')] }) }, links: { bk: ln('db', 'bk', { style: 'dashed' }) } });
  const kms = { kms: box(10, 10, { color: 'violet', glyph: 'key', label: 'Key service', w: 1.7, h: 1.3, tags: [tg('master key never leaves', 'violet', 'shield')] }) };
  const s7 = mk({ label: 'HTTPS', adLabel: 'mTLS', db: { tags: [tg('data encrypted with data keys', 'green', 'lock')] }, extra: kms, links: { ak: ln('api', 'kms', { heads: 'both', label: 'unwrap data key' }) },
    f: [fl('ua ad', { bounce: true, rate: .6 }), fl('ak', { bounce: true, rate: .3, kind: 'write' })] });
  const s8 = mk({ label: 'HTTPS', adLabel: 'mTLS', api: { tags: [tg('DB_PASSWORD = "s3cr3t!" in code', 'red', 'git')] }, extra: { p: P('Secrets in code', ['! visible to everyone with repo access', '! copied into every clone and backup', '! stays in git history forever', '! bots scan public repos in minutes'], 'alert') } });
  const s9 = mk({ label: 'HTTPS', adLabel: 'mTLS', api: { tags: [tg('fetches secret at start-up', 'green', 'key')] }, extra: { vault: box(10, 10, { color: 'violet', glyph: 'lock', label: 'Secrets manager', w: 1.8, h: 1.3 }) }, links: { av: ln('api', 'vault', { heads: 'both', label: 'who am I? → secret' }) },
    f: [fl('ua ad', { bounce: true, rate: .6 }), fl('av', { bounce: true, rate: .3, kind: 'write' })] });
  const s10 = mk({ label: 'HTTPS', adLabel: 'mTLS', extra: { vault: box(10, 10, { color: 'violet', glyph: 'lock', label: 'Secrets manager', w: 1.8, h: 1.3, tags: [tg('rotates DB password daily', 'green', 'refresh')] }) }, links: { av: ln('api', 'vault', { heads: 'both' }), vd: ln('vault', 'db', { style: 'dashed', label: 'new password' }) },
    f: [fl('ua ad', { bounce: true, rate: .6 }), fl('vd', { kind: 'write', rate: .3 })] });
  const s11 = scene({ a: phone(-6, 0, 'Alice'), srv: box(0, 9, { color: 'blue', label: 'Chat server', tags: [tg('sees only ciphertext', 'green', 'eye')] }), b: phone(8, 6, 'Bob') },
    { as: ln('a', 'srv', { label: 'locked for Bob' }), sb: ln('srv', 'b') }, [fl('as sb', { kind: 'push', rate: .5 })]);
  s11.entities.p = panel(8, 14, 'End-to-end', ['only the devices hold the keys', '+ even the server cannot read', '! server cannot search or scan', '! lost device = lost key, unless backed up'], { dx: 40, dy: -40, icon: 'lock' });
  const s12 = ext(s9, { e: { p: panel(16, 2, 'Encryption & secrets', ['TLS for everything in transit', 'mTLS between services', 'encrypt data and backups at rest', 'keys live in a key service', 'secrets in a manager, rotated', 'end-to-end when servers must not read'], { dx: 40, dy: -60, icon: 'lock' }) } });

  defineLesson('encryption', {
    summary: 'Protect data as it travels and where it is stored, and keep passwords and keys out of your code.',
    minutes: 12, level: 'intermediate',
    metrics: ['inTransit', 'atRest', 'secrets'],
    legend: ['req', 'res', ['attack', 'eavesdropper'], ['write', 'key / secret'], ['push', 'encrypted message']],
    goals: [['How TLS protects data in transit', 1], ['Why internal traffic needs encryption too', 3], ['How encryption at rest and key services work', 5], ['Why secrets must not live in code', 7], ['What end-to-end encryption adds', 10]],
    steps: [
      { s: 'Plain text', c: 'problem', t: 'Anyone can listen', sc: s1,
        b: ['On café Wi-Fi, anyone on the network can read unencrypted traffic, including passwords and card numbers, and even change pages on the way.'],
        m: { inTransit: 'no', atRest: 'no', secrets: 'source code' } },
      { s: 'TLS', c: 'solution', t: 'HTTPS', sc: s2,
        b: ['<b>HTTPS</b> wraps HTTP in TLS encryption. The eavesdropper sees only scrambled bytes, and a certificate proves the browser is really talking to the shop.'],
        ch: ['+ TLS certificate'], m: { inTransit: 'to the edge', atRest: 'no', secrets: 'source code' } },
      { s: 'Handshake', c: 'insight', t: 'How TLS works', sc: s3,
        b: ['The server presents a certificate signed by an authority the browser trusts. The two sides use public-key cryptography to agree on a shared session key, then encrypt the data with fast symmetric encryption.'],
        m: { inTransit: 'to the edge', atRest: 'no', secrets: 'source code' } },
      { s: 'Inside', c: 'problem', t: 'Inside the network', sc: s4,
        b: ['TLS often ends at the load balancer; traffic between internal services travels in plain text. An attacker who gets one foothold inside can read it all.', 'Use <b>mutual TLS</b> between services, where both sides prove who they are.'],
        co: ['insight', 'Zero trust: do not trust a request just because it comes from inside the network.'],
        ch: ['+ mTLS between services'], m: { inTransit: 'yes', atRest: 'no', secrets: 'source code' } },
      { s: 'At rest', c: 'problem', t: 'Stolen disks and backups', sc: s5,
        b: ['Data on disk is still readable if someone gets the disk, a snapshot or a backup file.'],
        m: { inTransit: 'yes', atRest: 'no', secrets: 'source code' } },
      { s: 'Encrypt', c: 'solution', t: 'Encryption at rest', sc: s6,
        b: ['Encrypt databases, disks and backups, typically with AES-256. Without the key, a stolen copy is useless.', 'Cloud providers offer this with a switch.'],
        ch: ['+ Encryption at rest'], m: { inTransit: 'yes', atRest: 'yes', secrets: 'source code' } },
      { s: 'Keys', c: 'technique', t: 'Where the keys live', sc: s7,
        b: ['Encryption is only as safe as its keys. A <b>key management service</b> keeps master keys in hardened storage and never hands them out; it only wraps and unwraps the data keys that do the actual encryption.', 'Every key use is logged.'],
        ch: ['+ Key management service'], m: { inTransit: 'yes', atRest: 'yes', secrets: 'source code' } },
      { s: 'Secrets', c: 'problem', t: 'Passwords in code', sc: s8,
        b: ['The database password is written in the source code. Everyone with repo access has it, it lives forever in git history, and a public repo is scanned by bots within minutes.'],
        co: ['warn', 'If a secret was ever committed, treat it as leaked and replace it.'],
        m: { inTransit: 'yes', atRest: 'yes', secrets: 'source code' } },
      { s: 'Manager', c: 'solution', t: 'A secrets manager', sc: s9,
        b: ['Store secrets in a <b>secrets manager</b>. Services prove their own identity and fetch the secrets they are allowed, at start-up or on demand.', 'Code contains only the secret’s name.'],
        ch: ['+ Secrets manager'], m: { inTransit: 'yes', atRest: 'yes', secrets: 'secrets manager' } },
      { s: 'Rotation', c: 'technique', t: 'Rotate secrets', sc: s10,
        b: ['Change secrets regularly, ideally automatically. Some managers create short-lived database passwords per service.', 'A leaked secret then stops working soon.'],
        m: { inTransit: 'yes', atRest: 'yes', secrets: 'secrets manager' } },
      { s: 'End-to-end', c: 'insight', t: 'End-to-end encryption', sc: s11,
        b: ['In <b>end-to-end</b> encryption, only the users’ devices hold the keys. The server just relays ciphertext it cannot read.', 'The cost: the server cannot search, filter or recover messages.'],
        m: { inTransit: 'end-to-end', atRest: 'yes', secrets: 'secrets manager' } },
      { s: 'Recap', c: 'recap', t: 'Encryption in short', sc: s12,
        b: ['<ul class="takeaways"><li>TLS for all traffic; mTLS inside.</li><li>Encrypt data and backups at rest.</li><li>Keep keys in a key service.</li><li>Secrets belong in a manager, rotated, never in code.</li><li>End-to-end when even the server must not read.</li></ul>'],
        co: ['next', 'Next chapter: shipping, testing and deploying safely.'],
        m: { inTransit: 'yes', atRest: 'yes', secrets: 'secrets manager' } }
    ]
  });
})();
