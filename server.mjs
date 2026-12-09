import express from 'express';
import pg from 'pg';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { flows, months, report, today } from './public/cash.js';

const app = express();
const production = process.env.NODE_ENV === 'production';
const ownerKey = process.env.OWNER_KEY;
const deviceToken = process.env.DEVICE_TOKEN || (!production && 'terangkas-local-device');
const localDemo = !ownerKey && !production;
const database = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL }) : null;
if (production && (!ownerKey || !deviceToken || !database)) throw new Error('OWNER_KEY, DEVICE_TOKEN, dan DATABASE_URL wajib di produksi.');

const dataPath = process.env.TERANGKAS_DATA || '.terangkas-data.json';
const appDir = fileURLToPath(new URL('./public/', import.meta.url));
const file = fileURLToPath(new URL('./public/index.html', import.meta.url));
const sourceNames = ['manual', 'qris', 'iot'];
const key = /^[a-z0-9][a-z0-9_-]{0,79}$/i;
const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
const isoDate = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const stamp = () => new Date().toISOString();
const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const hash = value => createHash('sha256').update(value).digest('hex');
const publicGrant = ({ snapshot, ...grant }) => grant;
const fail = (status, message) => Object.assign(new Error(message), { status });

function initial(example = localDemo) {
  const current = today();
  const period = months(6);
  const entries = example ? period.flatMap((month, index) => {
    const amount = [4100000, 4820000, 4530000, 5400000, 5720000, 6600000][index];
    return [
      ['in', amount - 185000, 'Penjualan warung', 'qris', '02'],
      ['cost', Math.round(amount * .385), 'Belanja stok', 'manual', '03'],
      ['draw', 550000 + index * 10000, 'Belanja rumah', 'manual', '04'],
      ['in', 185000, 'Penjualan tunai', 'manual', '05']
    ].map(([type, nominal, note, source, day], i) => ({
      id: `demo-${index}-${i}`, date: month === current.slice(0, 7) ? `${month}-${String(Math.min(Number(current.slice(-2)), Number(day))).padStart(2,'0')}` : `${month}-${day}`,
      type, amount: nominal, note, source, category: flows[type].categories[0], updated: stamp(), revisions: []
    }));
  }) : [];
  return { business: example ? 'Warung Sari Rasa' : 'Usaha saya', entries,
    inbox: example ? [{ id: 'demo-iot', amount: 65000, date: current, device: 'kasir-demo', source: 'iot', type: 'in', status: 'pending', received: stamp() },
      { id: 'demo-qris', amount: 82000, date: current, source: 'qris', type: null, note: 'Mutasi keluar', status: 'pending', received: stamp() }] : [],
    grants: [], applied: [] };
}

let state;
let writing = Promise.resolve();
if (database) {
  await database.query('CREATE TABLE IF NOT EXISTS terangkas_state (id integer PRIMARY KEY, data jsonb NOT NULL)');
  await database.query('INSERT INTO terangkas_state VALUES (1, $1) ON CONFLICT DO NOTHING', [initial()]);
} else {
  try { state = JSON.parse(await readFile(dataPath, 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; state = initial(); }
}

const demoSessions = new Map();
const demoLifetime = 8 * 60 * 60 * 1000;
const demoRequest = req => req.path.toLowerCase().startsWith('/api/demo/');
const bookRoute = path => ['/api' + path, '/api/demo' + path];

function demoSession(req, res, create = true) {
  const cookie = req.headers.cookie?.split(/;\s*/).find(value => value.startsWith('terangkas_demo='))?.split('=')[1];
  const now = Date.now();
  for (const [id, session] of demoSessions) if (session.expires <= now) demoSessions.delete(id);
  const existing = demoSessions.get(cookie);
  if (existing || !create) return existing;

  if (demoSessions.size >= 128) demoSessions.delete(demoSessions.keys().next().value);
  const id = randomBytes(24).toString('hex');
  const session = { data: initial(true), expires: now + demoLifetime };
  demoSessions.set(id, session);
  res.cookie('terangkas_demo', id, { path: '/api/demo', maxAge: demoLifetime, httpOnly: true, secure: production, sameSite: 'lax' });
  return session;
}

async function read(req) {
  if (req.demoSession) return req.demoSession.data;
  return database ? (await database.query('SELECT data FROM terangkas_state WHERE id = 1')).rows[0].data : state;
}
function change(req, action) {
  if (req.demoSession) {
    const draft = structuredClone(req.demoSession.data);
    const result = action(draft);
    if (Buffer.byteLength(JSON.stringify(draft)) > 200000) throw fail(409, 'Ruang penyimpanan demo sudah penuh.');
    req.demoSession.data = draft;
    return result;
  }
  if (!database) {
    const result = writing.then(async () => {
      const draft = structuredClone(state);
      const value = action(draft);
      await writeFile(dataPath + '.tmp', JSON.stringify(draft), { mode: 0o600 });
      await rename(dataPath + '.tmp', dataPath);
      state = draft;
      return value;
    });
    writing = result.catch(() => {});
    return result;
  }
  return (async () => {
    const client = await database.connect();
    try {
      await client.query('BEGIN');
      const draft = (await client.query('SELECT data FROM terangkas_state WHERE id = 1 FOR UPDATE')).rows[0].data;
      const value = action(draft);
      await client.query('UPDATE terangkas_state SET data = $1 WHERE id = 1', [draft]);
      await client.query('COMMIT');
      return value;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
  })();
}

function same(a, b) {
  return typeof a === 'string' && typeof b === 'string' && timingSafeEqual(Buffer.from(hash(a), 'hex'), Buffer.from(hash(b), 'hex'));
}
function signature(expires) {
  return createHmac('sha256', ownerKey).update(expires).digest('hex');
}
function authenticated(req) {
  if (localDemo) return true;
  const cookie = req.headers.cookie?.split('; ').find(value => value.startsWith('terangkas_session='))?.slice(18);
  const [expires, signed] = (cookie || '').split('.');
  return Number(expires) > Date.now() && same(signature(expires), signed);
}
function owner(req, res, next) {
  if (demoRequest(req)) {
    req.demoSession = demoSession(req, res);
    return next();
  }
  if (!authenticated(req)) return next(fail(401, 'Masuk lagi untuk melanjutkan.'));
  next();
}
function requireDate(date) {
  if (typeof date !== 'string' || !isoDate.test(date) || date > today() || date < '2000-01-01' ||
      new Date(date).toISOString().slice(0, 10) !== date) throw fail(400, 'Periksa tanggal catatan.');
  return date;
}
function requireAmount(amount) {
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 1e12) throw fail(400, 'Isi nominal antara Rp1 dan Rp1 triliun.');
  return amount;
}
function flow(type) {
  if (!Object.hasOwn(flows, type)) throw fail(400, 'Pilih jenis arus.');
  return type;
}
function view(req, data) {
  return { business: data.business, entries: data.entries, inbox: data.inbox, grants: data.grants.map(publicGrant),
    demo: Boolean(req.demoSession) || localDemo, deviceEnabled: !req.demoSession && Boolean(deviceToken) };
}

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" });
  next();
});
app.use('/api', express.json({ limit: '250kb' }), (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET', 'HEAD'].includes(req.method) && req.get('Sec-Fetch-Site') === 'cross-site') return next(fail(403, 'Permintaan ditolak.'));
  if (!['GET', 'HEAD'].includes(req.method) && !req.is('application/json')) return next(fail(415, 'Kirim data dalam format JSON.'));
  next();
});

app.get('/health', async (_req, res) => {
  if (database) await database.query('SELECT 1');
  res.json({ ok: true });
});
app.get(bookRoute('/state'), owner, async (req, res) => res.json(view(req, await read(req))));
app.post('/api/login', (req, res) => {
  if (!localDemo && !same(req.body?.key, ownerKey)) throw fail(401, 'Kunci masuk belum cocok.');
  if (!localDemo) {
    const expires = String(Date.now() + 12 * 60 * 60 * 1000);
    res.cookie('terangkas_session', `${expires}.${signature(expires)}`, { httpOnly: true, secure: production, sameSite: 'strict', maxAge: 43200000 });
  }
  res.json({ ok: true });
});
app.post('/api/logout', (_req, res) => {
  res.clearCookie('terangkas_session', { httpOnly: true, secure: production, sameSite: 'strict' });
  res.json({ ok: true });
});

app.post(bookRoute('/entries'), owner, async (req, res) => {
  const { id, op, action, input = {} } = req.body ?? {};
  if (!key.test(id || '') || !key.test(op || '')) throw fail(400, 'Catatan belum lengkap.');
  const next = await change(req, data => {
    if (data.applied.includes(op)) return view(req, data);
    const existing = data.entries.find(entry => entry.id === id);
    if (action === 'delete') {
      if (!existing || existing.deleted) throw fail(404, 'Catatan sudah tidak tersedia.');
      existing.revisions.push({ at: stamp(), amount: existing.amount, type: existing.type, date: existing.date,
        category: existing.category, note: existing.note, deleted: true });
      existing.deleted = true;
      existing.updated = stamp();
    } else if (action === 'save') {
      const type = flow(input.type);
      const category = clean(input.category, 40) || flows[type].categories[0];
      const values = { type, category, date: requireDate(input.date), amount: requireAmount(input.amount), note: clean(input.note, 120), updated: stamp() };
      if (existing && !existing.deleted) {
        existing.revisions.push({ at: stamp(), amount: existing.amount, type: existing.type, date: existing.date, category: existing.category, note: existing.note });
        Object.assign(existing, values);
      } else if (!existing) {
        data.entries.push({ id, ...values, source: 'manual', revisions: [] });
      } else throw fail(409, 'Catatan sudah dihapus.');
    } else throw fail(400, 'Tindakan tidak dikenali.');
    data.applied.push(op);
    return view(req, data);
  });
  res.json(next);
});

app.post(bookRoute('/import'), owner, async (req, res) => {
  const rows = req.body?.rows;
  if (!Array.isArray(rows) || !rows.length || rows.length > 500) throw fail(400, 'Unggah antara 1 dan 500 baris.');
  const prepared = rows.map((row, index) => {
    const item = { source: 'qris', type: row.type === 'in' ? 'in' : null, amount: requireAmount(row.amount),
      date: requireDate(row.date), note: clean(row.note, 120), status: 'pending', received: stamp() };
    const identity = clean(row.reference, 80) || JSON.stringify([item.type, item.amount, item.date, item.note, index]);
    return { ...item, id: 'qris-' + hash(identity).slice(0, 32) };
  });
  res.json(await change(req, data => {
    const known = new Set(data.inbox.map(item => item.id));
    let added = 0;
    for (const item of prepared) {
      if (known.has(item.id)) continue;
      known.add(item.id);
      data.inbox.push(item);
      added++;
    }
    return { added, duplicates: prepared.length - added, state: view(req, data) };
  }));
});

app.post('/api/device/events', async (req, res) => {
  if (!deviceToken || !same(req.get('Authorization'), `Bearer ${deviceToken}`)) throw fail(401, 'Kunci perangkat tidak cocok.');
  const { device_id: device, event_id: event, amount, occurred_at: occurred } = req.body ?? {};
  if (!key.test(device || '') || !key.test(event || '') || typeof occurred !== 'string' ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(occurred) ||
      !Number.isFinite(Date.parse(occurred)) || Date.parse(occurred) > Date.now() + 300000) throw fail(400, 'Periksa identitas perangkat dan waktu transaksi.');
  const date = requireDate(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date(occurred)));
  const id = 'iot-' + hash(device + ':' + event).slice(0, 32);
  requireAmount(amount);
  const duplicate = await change(req, data => {
    const existing = data.inbox.find(item => item.id === id);
    if (existing) {
      if (existing.amount !== amount || existing.date !== date) throw fail(409, 'ID peristiwa sudah dipakai untuk transaksi lain.');
      return true;
    }
    data.inbox.push({ id, device, amount, date, source: 'iot', type: 'in', status: 'pending', received: stamp() });
    return false;
  });
  res.status(duplicate ? 200 : 201).json({ duplicate, id });
});

app.post(bookRoute('/inbox/:id'), owner, async (req, res) => {
  res.json(await change(req, data => {
    const item = data.inbox.find(row => row.id === req.params.id);
    if (!item) throw fail(404, 'Baris tidak ditemukan.');
    if (item.status !== 'pending') return view(req, data);
    const decision = req.body?.type;
    if (decision === 'ignore') item.status = 'ignored';
    else {
      const type = flow(decision);
      if ((item.type && type !== item.type) || (!item.type && type === 'in')) throw fail(400, 'Pilih arus yang sesuai.');
      item.status = 'accepted';
      data.entries.push({ id: item.id, amount: item.amount, date: item.date, source: item.source, type,
        note: item.note || (item.device && `Penjualan · ${item.device}`) || 'Mutasi QRIS',
        category: flows[type].categories[0], updated: stamp(), revisions: [] });
    }
    return view(req, data);
  }));
});

app.post(bookRoute('/share'), owner, async (req, res) => {
  const { start, end, days, consent } = req.body ?? {};
  const recipient = clean(req.body?.recipient, 80);
  const purpose = clean(req.body?.purpose, 100);
  if (!recipient || !purpose || consent !== true || !monthPattern.test(start) || !monthPattern.test(end) ||
      end < start || end > today().slice(0, 7) || start < months(24, end)[0] || ![7, 14, 30].includes(days)) {
    throw fail(400, 'Lengkapi penerima, tujuan, periode, dan persetujuan.');
  }
  res.status(201).json(await change(req, data => {
    const summary = report(data.entries, start, end);
    if (summary.recordedMonths < 3) throw fail(400, 'Pilih periode dengan catatan di minimal 3 bulan.');
    const snapshot = { business: data.business, summary, created: stamp() };
    const grant = { id: randomBytes(24).toString('hex'), recipient, purpose, start, end,
      expires: new Date(Date.now() + days * 86400000).toISOString(), revoked: null, snapshot,
      checksum: hash(JSON.stringify(snapshot)), accesses: [] };
    data.grants.unshift(grant);
    return publicGrant(grant);
  }));
});
app.post(bookRoute('/share/:id/revoke'), owner, async (req, res) => {
  res.json(await change(req, data => {
    const grant = data.grants.find(item => item.id === req.params.id);
    if (!grant) throw fail(404, 'Izin tidak ditemukan.');
    grant.revoked ||= stamp();
    return view(req, data);
  }));
});
app.get(bookRoute('/shared/:id'), async (req, res) => {
  if (demoRequest(req)) {
    req.demoSession = demoSession(req, res, false);
    if (!req.demoSession) throw fail(404, 'Buka pratinjau dari sesi demo yang membuatnya.');
  }
  const result = await change(req, data => {
    const grant = data.grants.find(item => item.id === req.params.id);
    if (!grant) throw fail(404, 'Tautan ringkasan tidak ditemukan.');
    if (grant.revoked) throw fail(410, 'Izin dicabut oleh pemilik.');
    if (new Date(grant.expires).getTime() <= Date.now()) throw fail(410, 'Izin sudah berakhir.');
    grant.accesses.unshift(stamp());
    grant.accesses = grant.accesses.slice(0, 100);
    return { ...grant.snapshot, recipient: grant.recipient, purpose: grant.purpose, expires: grant.expires, checksum: grant.checksum };
  });
  res.json(result);
});
app.post(bookRoute('/business'), owner, async (req, res) => {
  const business = clean(req.body?.business, 60);
  if (!business) throw fail(400, 'Isi nama usaha.');
  res.json(await change(req, data => { data.business = business; return view(req, data); }));
});

app.use('/api', (_req, _res, next) => next(fail(404, 'Halaman tidak ditemukan.')));
app.use(express.static(appDir));
app.get(['/demo', /^\/demo\/share\/[a-f0-9]{48}$/], (_req, res) => res.sendFile(file));
app.get(/^\/share\/[a-f0-9]{48}$/, (_req, res) => res.sendFile(file));
app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? 'Layanan sedang bermasalah. Coba lagi.' : (error.type ? 'Data yang dikirim tidak bisa dibaca.' : error.message) });
});
app.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('TERANGKAS siap menerima permintaan.'));
