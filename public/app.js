import { flows, money, today, months, monthLabel, dateLabel, totals, report } from './cash.js';

const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const paths = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z', plus:'M12 5v14M5 12h14', list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  chart:'M4 4v16h16M8 15l4-4 4 2 4-5', calc:'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm2 5h8M8 12h2m4 0h2m-8 4h2m4 0h2',
  share:'M12 15V3m-4 4 4-4 4 4M5 12v8h14v-8', device:'M8 16h8m-6 4h4M7.8 10a6 6 0 0 1 8.4 0m-11-3a10 10 0 0 1 13.6 0m-14 7h14v3H5z',
  upload:'M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4', user:'M20 21a8 8 0 0 0-16 0m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  down:'M6 6l12 12M8 18h10V8', up:'M6 18 18 6M8 6h10v10', personal:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-9h.01',
  arrow:'M4 12h16m-6-6 6 6-6 6', right:'m9 6 6 6-6 6', back:'M20 12H4m6-6-6 6 6 6', calendar:'M7 3v4m10-4v4M4 9h16M4 5h16v16H4z',
  check:'m5 12 4 4L19 6', download:'M12 4v12m-5-5 5 5 5-5M4 19h16', shield:'m12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6z',
  cloud:'M6 17h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9Z', menu:'M4 6h16M4 12h16M4 18h16', refresh:'M19 10a7 7 0 1 0 0 5m0-10v5h-5'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.arrow}"/></svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
const logo = `<img class="logo" src="/logo.png" alt="TERANGKAS" width="188" height="37">`;
const sourceLabel = { manual: 'Catatan manual', qris: 'Mutasi QRIS', iot: 'Perangkat IoT' };
const nav = [
  ['beranda','home','Beranda'], ['catat','plus','Catat'], ['riwayat','list','Riwayat'],
  ['ringkasan','chart','Ringkasan'], ['cicilan','calc','Uji cicilan'], ['bagikan','share','Bagikan'],
  ['qris','upload','Unggah QRIS'], ['perangkat','device','Perangkat IoT']
];
const titles = {
  beranda:['Buku kas usaha',''], catat:['Catat transaksi','Pilih jenis arus, lalu isi nominal.'],
  riwayat:['Riwayat transaksi','Telusuri catatan dan periksa asal angkanya.'],
  ringkasan:['Ringkasan arus kas','Lihat uang masuk, biaya usaha, dan ambil pribadi dalam satu periode.'],
  cicilan:['Uji cicilan','Lihat sisa uang usaha jika penjualan turun.'],
  bagikan:['Bagikan ringkasan','Atur siapa yang boleh membaca ringkasan dan sampai kapan.'],
  izin:['Beri izin baru','Pilih penerima dan batas akses ke ringkasan usaha.'],
  qris:['Unggah mutasi QRIS','Periksa baris mutasi sebelum menambahkannya ke buku kas.'],
  antrean:['Perlu diperiksa','Tandai data dari mutasi atau perangkat sebelum ikut dihitung.'],
  perangkat:['Perangkat IoT','Periksa data penjualan yang dikirim dari perangkat kasir.'],
  akun:['Pengaturan usaha','Atur nama usaha dan unduh salinan catatan.'],
  pendamping:['Tampilan pendamping','Lihat kebiasaan mencatat tanpa membuka nominal transaksi.']
};
const juryDemo = /^\/demo(?:\/|$)/.test(location.pathname);
const cacheKey = juryDemo ? 'terangkas-demo-cache-v1' : 'terangkas-cache-v1';
const queueKey = juryDemo ? 'terangkas-demo-queue-v1' : 'terangkas-queue-v1';
const sharePath = juryDemo ? '/demo/share/' : '/share/';
function fromLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
let state = null;
let queue = fromLocal(queueKey, []);
let online = navigator.onLine;
let login = false;
let shared = null;
let loadError = '';
let currentMonth = today().slice(0,7);
let range = { start: months(3)[0], end: currentMonth };
let selection = 'in';
let historyFilter = 'all';
let inboxFilter = 'all';
let preview = [];
let filename = '';
let simulation = { amount: 650000, term: 12, fixed: 50, first: 15, second: 30 };
let noticeTimer;
let syncing = false;
let menuOpen = false;
let profileOpen = false;

function notify(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.classList.add('visible');
  noticeTimer = setTimeout(() => notice.classList.remove('visible'), 5500);
}
async function api(path, body) {
  const response = await fetch((juryDemo ? '/api/demo/' : '/api/') + path, body === undefined ? { cache: 'no-store' } : {
    method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body), cache: 'no-store'
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status });
  return result;
}
function setState(data) {
  state = data;
  localStorage.setItem(cacheKey, JSON.stringify(data));
}
function setQueue(value) {
  localStorage.setItem(queueKey, JSON.stringify(value));
  queue = value;
}
const sharedId = /^(?:\/demo)?\/share\/([a-f0-9]{48})$/.exec(location.pathname)?.[1];
const route = () => (location.hash.slice(1).split('/')[0] || 'beranda');
const detail = () => location.hash.slice(1).split('/')[1];
function go(page) {
  if (location.hash === '#' + page) render();
  else location.hash = page;
}
function ownerState() {
  const entries = new Map(state.entries.map(entry => [entry.id, entry]));
  for (const task of queue) {
    const old = entries.get(task.id);
    entries.set(task.id, { ...(old || { source: 'manual', revisions: [] }), ...task.input, id: task.id,
      updated: task.updated, deleted: task.action === 'delete', waiting: true });
  }
  return [...entries.values()].sort((a,b) => b.date.localeCompare(a.date) || b.updated.localeCompare(a.updated));
}
const pending = () => state.inbox.filter(item => item.status === 'pending');
const button = (label, href, symbol, style = 'secondary') => `<a class="button ${style}" href="#${href}">${symbol ? icon(symbol) : ''}${label}</a>`;
const heading = (name, text, action = '') => `<header class="page-heading"><div><h1>${name}</h1>${text ? `<p>${text}</p>` : ''}</div>${action}</header>`;
const empty = (title, body, action = '') => `<div class="empty"><span class="empty-mark">${icon('list')}</span><h3>${title}</h3><p>${body}</p>${action}</div>`;
const metric = (type, value, tone = '') => `<div class="metric"><span>${flows[type].label}</span><strong class="${tone}">${money(value)}</strong></div>`;
const badge = (label, tone = '') => `<span class="badge ${tone}">${label}</span>`;
const flowIcon = type => `<span class="flow-icon ${type}">${icon(flows[type].icon)}</span>`;
const periodTitle = key => `${monthLabel(key)} ${key.slice(0,4)}`;
const periodText = (start, end) => start === end ? periodTitle(start) : `${periodTitle(start)} – ${periodTitle(end)}`;
const routeActive = page => ({ antrean: inboxFilter === 'iot' ? 'perangkat' : 'qris', izin: 'bagikan', detail: 'riwayat', ubah: 'riwayat', transaksi:'catat' }[page] || page);
function link(page, symbol, label, active) {
  return `<a href="#${page}" ${active === page ? 'class="active" aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span>${page === 'perangkat' && pending().some(item => item.source === 'iot') ? '<i class="nav-dot" aria-hidden="true"></i>' : ''}</a>`;
}
function shell(content, page) {
  const active = routeActive(page);
  const primary = nav.slice(0,6).map(item => link(...item, active)).join('');
  const sources = nav.slice(6).map(item => link(...item, active)).join('');
  const mobile = [nav[0], nav[1], nav[3], nav[5]].map(item => link(...item, active)).join('');
  const name = esc(state.business);
  return `<div class="shell">
    <aside class="rail">
      <a href="#beranda" class="brand">${logo}</a>
      <nav class="rail-nav" aria-label="Navigasi utama">${primary}<span class="nav-label">Sumber data</span>${sources}</nav>
      <div class="rail-foot"><span class="connection-dot ${online ? '' : 'off'}"></span><span>${online ? (state.demo ? 'Ruang demo' : 'Terhubung') : 'Tanpa sinyal'}<small>${state.demo ? 'Data contoh' : 'Buku kas usaha'}</small></span></div>
    </aside>
    <div class="work">
      <div class="topbar">
        <div class="mobile-brand"><a href="#beranda">${logo}</a></div>
        <div class="desk-crumb">Ruang usaha <span>/</span> <b>${name}</b></div>
        <div class="tools">
          ${state.demo ? badge('Data contoh', 'demo-label') : ''}
          <button class="icon-button mobile-menu" type="button" data-action="menu" aria-expanded="${menuOpen}" aria-controls="more-navigation" aria-label="Menu lainnya">${icon('menu')}</button>
          <button class="profile" type="button" data-action="profile" aria-expanded="${profileOpen}" aria-controls="account-navigation" aria-label="Akun usaha">${esc(state.business.split(/\s+/).slice(0,2).map(word => Array.from(word)[0]?.toUpperCase()).join('') || 'U')}</button>
        </div>
        <nav id="more-navigation" class="popover menu-panel" aria-label="Menu lainnya" ${menuOpen ? '' : 'hidden'}>${nav.map(item => link(...item, active)).join('')}</nav>
        <nav id="account-navigation" class="popover profile-panel" aria-label="Akun" ${profileOpen ? '' : 'hidden'}>${link('akun','user','Pengaturan usaha',active)}${link('pendamping','shield','Tampilan pendamping',active)}</nav>
      </div>
      <main id="main-content" tabindex="-1">
        ${!online ? `<div class="offline">${icon('cloud')} <span>Tanpa sinyal. Catatan baru tersimpan di ponsel.</span></div>` : ''}
        ${online && queue.length ? `<div class="offline">${icon('cloud')} <span>${queue.length} perubahan menunggu sinkron.</span><button class="text-button" data-action="sync">Coba lagi</button></div>` : ''}
        ${content}
      </main>
      <nav class="mobile-nav" aria-label="Navigasi ponsel">${mobile}</nav>
    </div></div>`;
}

function chart(series) {
  const max = Math.max(1, ...series.map(row => Math.abs(row.net)));
  const hasDeficit = series.some(row => row.net < 0);
  const bar = (row, className) => `<span class="bar ${className}" style="--bar-height:${row.net ? 100*Math.abs(row.net)/max : 0}%" title="${money(row.net)}"></span>`;
  return `<div class="chart" role="img" aria-label="${esc(series.map(row => monthLabel(row.month) + ': ' + money(row.net)).join(', '))}">
    <div class="bars" aria-hidden="true">${series.map((row, i) => `<div class="bar-column"><div class="bar-space">${row.net >= 0 ? bar(row, i === series.length - 1 ? 'current' : '') : ''}</div>${hasDeficit ? `<div class="deficit-space">${row.net < 0 ? bar(row,'negative-bar') : ''}</div>` : ''}<span>${monthLabel(row.month,'short')}</span></div>`).join('')}</div>
  </div>`;
}
function entriesList(entries, compact = false) {
  if (!entries.length) return empty('Belum ada catatan', 'Mulai dari penjualan hari ini.', button('Catat sekarang','catat','plus','primary'));
  return `<ul class="entry-list">${entries.map(entry => `<li><a href="#detail/${entry.id}" class="entry">
    ${flowIcon(entry.type)}<span class="entry-name"><strong>${esc(entry.note || entry.category || flows[entry.type].label)}</strong>
    <small>${dateLabel(entry.date)} · ${compact ? flows[entry.type].label : sourceLabel[entry.source]}${entry.waiting ? ' · Menunggu sinkron' : ''}</small></span>
    <strong class="entry-amount ${entry.type === 'in' ? 'gain' : ''}">${flows[entry.type].sign}${money(entry.amount)}</strong>${icon('right')}</a></li>`).join('')}</ul>`;
}

function home(entries) {
  const [lastMonth] = months(2, currentMonth);
  const summary = totals(entries,currentMonth);
  const previous = totals(entries,lastMonth);
  const difference = summary.net - previous.net;
  const greeting = state.business;
  const count = pending().length;
  const actions = Object.entries(flows).map(([type, item]) => `<a class="flow-action" href="#transaksi/${type}">${flowIcon(type)}<strong>${item.label}</strong>${icon('right')}</a>`).join('');
  return `${heading(esc(greeting), 'Buku kas usaha')}
  <div class="dashboard">
    <section class="card balance">
      <div class="section-heading"><h2>Ringkasan kas</h2><button class="period-pill" type="button" data-action="period">${icon('calendar')} ${periodTitle(currentMonth)} ${icon('right')}</button></div>
      <label class="period-picker" hidden>Pilih bulan <input type="month" data-input="current-month" value="${currentMonth}" max="${today().slice(0,7)}"></label>
      <div class="balance-main"><div><span>Sisa setelah pengambilan pribadi</span><strong class="balance-number">${money(summary.net)}</strong></div>
      ${previous.count ? `<span class="comparison ${difference < 0 ? 'lower' : ''}">${difference ? icon(difference < 0 ? 'down' : 'up') : ''} ${difference === 0 ? 'Sama seperti bulan lalu' : `${money(Math.abs(difference))} ${difference > 0 ? 'lebih banyak' : 'lebih sedikit'} dari bulan lalu`}</span>` : ''}</div>
      <div class="metrics">${metric('in',summary.in,'gain')}${metric('cost',summary.cost)}${metric('draw',summary.draw)}</div>
    </section>
    <section class="card quick" aria-labelledby="quick-heading">
      <h2 id="quick-heading">Catat cepat</h2>
      <div class="quick-actions">${actions}</div>
    </section>
    ${count ? `<section class="card review-strip"><span class="review-icon">${icon('list')}</span><div><h2>${count} transaksi menunggu pemeriksaan</h2><p>Cocokkan kiriman QRIS dan perangkat sebelum dicatat.</p></div><a class="inline-link" href="#antrean/all">Periksa antrean ${icon('arrow')}</a></section>` : ''}
    <section class="card activity"><div class="section-heading"><h2>Catatan terbaru</h2><a class="inline-link" href="#riwayat">Lihat semua ${icon('arrow')}</a></div>
      ${entriesList(entries.filter(row => !row.deleted && row.date.slice(0,7) === currentMonth).slice(0,4), true)}
    </section>
    <section class="card trend"><div class="section-heading"><div><h2>Sisa kas per bulan</h2><p>Enam bulan terakhir</p></div>${icon('chart')}</div>
      ${chart(months(6,currentMonth).map(month => ({ month, ...totals(entries, month) })))}
      <a class="inline-link" href="#ringkasan">Lihat ringkasan ${icon('arrow')}</a>
    </section>
  </div>`;
}

function choose() {
  return `${heading(...titles.catat)}<div class="card choose">${Object.entries(flows).map(([type, item]) => `<a class="choose-row" href="#transaksi/${type}">${flowIcon(type)}<span><strong>${item.label}</strong><small>${({ in:'Penjualan tunai dan penerimaan usaha',cost:'Belanja stok dan pengeluaran usaha',draw:'Uang usaha yang dipakai untuk keperluan pribadi' })[type]}</small></span>${icon('right')}</a>`).join('')}</div><div class="source-actions">${button('Unggah mutasi QRIS','qris','upload')}${button('Periksa data masuk','antrean/all','list')}</div>`;
}
function entryForm(entry) {
  const section = route();
  const type = entry?.type || (Object.hasOwn(flows, detail()) ? detail() : selection);
  const item = flows[type];
  return `${button(entry ? 'Kembali ke catatan' : 'Pilih arus lain',entry ? 'detail/' + entry.id : 'catat','back','plain')}
  ${heading(entry ? 'Ubah catatan' : item.label, entry ? 'Perubahan tersimpan di riwayat catatan.' : 'Masukkan nominal dan tanggal transaksi.')}
  <form id="entry-form" class="card form entry-form" data-id="${entry?.id || ''}" data-type="${type}">
    <div class="entry-layout"><div class="amount-block"><label for="amount">Nominal</label><div class="amount-input"><span>Rp</span><input required id="amount" name="amount" inputmode="numeric" pattern="[0-9.]+" autocomplete="off" placeholder="0" value="${entry?.amount || ''}"></div>
      <div class="keypad" aria-label="Papan angka">${['1','2','3','4','5','6','7','8','9','000','0','Hapus'].map(number => `<button type="button" data-digit="${number}" ${number === 'Hapus' ? 'aria-label="Hapus satu angka"' : ''}>${number === 'Hapus' ? icon('back') : number}</button>`).join('')}</div></div>
      <div class="entry-fields"><label>Kategori<select name="category">${[...new Set([...(entry ? [entry.category] : []), ...item.categories])].map(category => `<option ${category === entry?.category ? 'selected' : ''}>${esc(category)}</option>`).join('')}</select></label>
      <label>Tanggal<input type="date" name="date" required value="${entry?.date || today()}" max="${today()}"></label>
      <label>Catatan <span class="muted">(opsional)</span><input name="note" maxlength="120" placeholder="Contoh: Penjualan warung" value="${esc(entry?.note)}"></label>
      <button class="button primary" type="submit">${icon('check')} ${section === 'ubah' ? 'Simpan perubahan' : 'Simpan catatan'}</button></div>
    </div>
  </form>`;
}
function history(entries) {
  const filtered = entries.filter(entry => !entry.deleted && (historyFilter === 'all' || entry.type === historyFilter));
  return `${heading(...titles.riwayat, button('Catat transaksi','catat','plus','primary'))}<section class="card">
    <div class="pills" aria-label="Saring catatan">${[['all','Semua'], ...Object.entries(flows).map(([type,item]) => [type,item.label])].map(([type,label]) => `<button type="button" data-history="${type}" aria-pressed="${historyFilter === type}">${label}</button>`).join('')}</div>
    ${entriesList(filtered)}</section>`;
}
function entryDetail(entry) {
  if (!entry || entry.deleted) return heading('Catatan tidak ditemukan','') + button('Kembali ke riwayat','riwayat','back');
  return `${button('Kembali ke riwayat','riwayat','back','plain')}${heading('Detail catatan','')}
  <div class="split"><section class="card"><div class="section-heading">${flowIcon(entry.type)}${badge(sourceLabel[entry.source])}</div>
    <h2>${flows[entry.type].label}</h2><strong class="balance-number">${money(entry.amount)}</strong>
    <dl class="facts"><div><dt>Tanggal</dt><dd>${dateLabel(entry.date)} ${entry.date.slice(0,4)}</dd></div><div><dt>Kategori</dt><dd>${esc(entry.category)}</dd></div><div><dt>Catatan</dt><dd>${esc(entry.note || '—')}</dd></div></dl>
    <div class="actions">${button('Ubah catatan','ubah/' + entry.id,'','primary')}<button type="button" class="button danger" data-delete="${entry.id}">Hapus</button></div></section>
    <section class="card"><h2>Jejak perubahan</h2>${entry.revisions.length ? `<ul class="timeline">${[...entry.revisions].reverse().map(revision => `<li><strong>${money(revision.amount)}</strong><span>${dateLabel(revision.date)} · ${esc(revision.category)}${revision.note ? ' · ' + esc(revision.note) : ''}</span><small>Diubah ${new Date(revision.at).toLocaleString('id-ID')}</small></li>`).join('')}</ul>` : '<p>Belum ada perubahan pada catatan ini.</p>'}</section></div>`;
}

function dateRange() {
  return `<form id="range-form" class="range-form"><label>Dari bulan<input type="month" name="start" value="${range.start}" max="${today().slice(0,7)}" required></label>
    <label>Sampai bulan<input type="month" name="end" value="${range.end}" max="${today().slice(0,7)}" required></label><button type="submit" class="button secondary">Terapkan</button></form>`;
}
function reportContent(data) {
  return `<div class="split report-grid"><section class="card report-balance"><div class="section-heading"><h2>Sisa setelah ambil pribadi</h2>${badge(periodText(data.start,data.end))}</div><strong class="balance-number">${money(data.net)}</strong>
  <p>Selisih usaha sebelum ambil pribadi ${money(data.business)}</p><div class="metrics">${metric('in',data.in,'gain')}${metric('cost',data.cost)}${metric('draw',data.draw)}</div></section>
  <section class="card"><div class="section-heading"><h2>Asal data</h2>${icon('shield')}</div><dl class="facts">${Object.entries(sourceLabel).map(([key,label]) => `<div><dt>${label}</dt><dd>${data.sources[key] || 0} catatan</dd></div>`).join('')}</dl></section>
  <section class="card monthly"><div class="section-heading"><h2>Sisa uang per bulan</h2>${icon('chart')}</div>
  ${chart(data.monthly.slice(-6))}<details><summary>Tabel arus kas bulanan</summary><div class="table-wrap"><table><thead><tr><th>Bulan</th><th>Masuk</th><th>Biaya</th><th>Pribadi</th><th>Sisa</th></tr></thead><tbody>${data.monthly.map(row => `<tr><th scope="row">${periodTitle(row.month)}</th><td>${money(row.in)}</td><td>${money(row.cost)}</td><td>${money(row.draw)}</td><td>${money(row.net)}</td></tr>`).join('')}</tbody></table></div></details></section></div>
  <p class="fine-print">Ini hitungan dari catatanmu. Bukan jaminan kredit disetujui.</p>`;
}
function summary(entries) {
  const data = report(entries,range.start,range.end);
  const access = data.recordedMonths >= 3;
  return `${heading(...titles.ringkasan, access ? button('Bagikan ringkasan','izin','share','primary') : '')}
    <section class="card range"><div class="section-heading"><h2>Periode catatan</h2>${access ? '<button type="button" class="button secondary" data-action="print">' + icon('download') + ' Simpan PDF</button>' : ''}</div>${dateRange()}</section>
    ${access ? reportContent(data) : `<section class="card">${empty('Catatan belum cukup', `Ada catatan di ${data.recordedMonths} bulan pada periode ini. Pilih periode dengan catatan di minimal 3 bulan.`, button('Catat dulu','catat','plus','primary'))}</section>`}`;
}
function installment(entries) {
  const data = report(entries,range.start,range.end);
  const covered = Math.max(1,data.recordedMonths);
  const average = { in: data.in / covered, cost: data.cost/covered, draw: data.draw/covered };
  const { amount, term, fixed, first, second } = simulation;
  const results = [0, first, second].map((drop,index) => {
    const income = average.in*(1-drop/100);
    const cost = average.cost*(1-(1-fixed/100)*drop/100);
    const left = Math.round(income - cost - average.draw - amount);
    const status = left < 0 ? ['Tidak cukup','bad'] : left < amount ? ['Tipis','warn'] : ['Aman','good'];
    return `<article class="scenario"><div class="section-heading"><h3>${index ? `Penjualan turun ${drop}%` : 'Penjualan normal'}</h3>${badge(...status)}</div>
      <strong>${money(left)}</strong><p>Sisa setelah cicilan per bulan</p><dl class="facts"><div><dt>Perkiraan penjualan</dt><dd>${money(Math.round(income))}</dd></div><div><dt>Perkiraan biaya</dt><dd>${money(Math.round(cost))}</dd></div></dl></article>`;
  }).join('');
  return `${heading(...titles.cicilan)}<section class="card"><div class="section-heading"><div><h2>Rencana cicilan</h2><p>${periodText(range.start,range.end)} · ubah periode di <a href="#ringkasan">Ringkasan</a></p></div>${badge('Perkiraan','estimate')}</div>
   <form id="simulation-form" class="form"><div class="form-grid"><label>Cicilan per bulan (Rp)<input name="amount" type="number" min="1" max="1000000000000" value="${amount}" required></label>
   <label>Lama cicilan (bulan)<input name="term" type="number" min="1" max="360" value="${term}" required></label></div>
   <details><summary>Atur asumsi biaya dan penjualan</summary><div class="form-grid assumption"><label>Bagian biaya tetap (%)<input type="number" name="fixed" min="0" max="100" value="${fixed}" required></label><label>Penurunan pertama (%)<input type="number" name="first" min="1" max="99" value="${first}" required></label><label>Penurunan kedua (%)<input type="number" name="second" min="2" max="100" value="${second}" required></label></div></details>
   <button type="submit" class="button primary">${icon('calc')} Hitung skenario</button></form></section>
   ${data.recordedMonths >= 3 ? `<section class="scenario-section"><div class="section-heading"><div><h2>Hasil uji cicilan</h2><p>Total cicilan ${money(amount * term)} selama ${term} bulan</p></div></div><div class="scenarios">${results}</div></section>`
   : `<section class="card">${empty('Catatan belum cukup','Gunakan periode dengan catatan di minimal 3 bulan untuk menghitung skenario.',button('Atur periode','ringkasan','calendar'))}</section>`}
   <p class="fine-print">Ini hitungan dari catatanmu. Bukan jaminan. Status Tipis berarti sisa uang kurang dari satu cicilan bulanan.</p>`;
}

const grantStatus = grant => grant.revoked ? ['Dicabut','bad'] : Date.parse(grant.expires) <= Date.now() ? ['Berakhir','warn'] : ['Aktif','good'];
function sharePage() {
  return `${heading(...titles.bagikan,button('Beri izin baru','izin','plus','primary'))}<section class="card">
    <div class="section-heading"><h2>Riwayat izin</h2>${icon('shield')}</div>
    ${state.grants.length ? state.grants.map(grant => {
      const [status,tone] = grantStatus(grant);
      return `<article class="grant"><div class="section-heading"><h3>${esc(grant.recipient)}</h3>${badge(status,tone)}</div>
        <p>${esc(grant.purpose)} · ${periodText(grant.start,grant.end)}</p><p>Berlaku sampai ${new Date(grant.expires).toLocaleDateString('id-ID')} · ${grant.accesses.length} kali dibuka</p>
        ${grant.accesses.length ? `<details><summary>Riwayat akses</summary><ul>${grant.accesses.map(at => `<li>Dibuka ${new Date(at).toLocaleString('id-ID')}</li>`).join('')}</ul></details>` : ''}
        ${status === 'Aktif' ? `<div class="actions">${juryDemo ? '' : `<button class="button secondary" type="button" data-copy="${grant.id}">Salin tautan</button>`}<a class="button secondary" href="${sharePath}${grant.id}">${juryDemo ? 'Pratinjau salinan' : 'Buka salinan'}</a><button class="button danger" type="button" data-revoke="${grant.id}">Cabut izin</button></div>` : ''}</article>`;
    }).join('') : empty('Belum ada izin berbagi','Ringkasan tetap tersimpan di buku kas sampai kamu membagikannya.')}</section>`;
}
function grantForm() {
  return `${button('Kembali ke bagikan','bagikan','back','plain')}${heading(...titles.izin)}
  <form id="grant-form" class="card form"><div class="form-grid"><label>Penerima<input name="recipient" placeholder="Contoh: Koperasi setempat" maxlength="80" required></label>
  <label>Tujuan<input name="purpose" placeholder="Contoh: Pembahasan modal usaha" maxlength="100" required></label>
  <label>Dari bulan<input type="month" name="start" value="${range.start}" max="${today().slice(0,7)}" required></label>
  <label>Sampai bulan<input type="month" name="end" value="${range.end}" max="${today().slice(0,7)}" required></label></div>
  <label>Masa berlaku<select name="days"><option value="7">7 hari</option><option value="14">14 hari</option><option value="30" selected>30 hari</option></select></label>
  <label class="check-label"><input type="checkbox" name="consent" required><span>Saya mengizinkan penerima membaca salinan ringkasan periode ini.</span></label>
  <button type="submit" class="button primary">${icon('share')} Beri izin</button></form>`;
}
function sharedPage() {
  if (!shared) return `<main class="standalone" id="main-content">${logo}<h1>${esc(loadError || 'Memuat ringkasan…')}</h1></main>`;
  return `<main class="standalone shared" id="main-content">${logo}${heading(esc(shared.business),'Ringkasan arus kas · baca saja')}
  <section class="card shared-meta"><h2>${periodText(shared.summary.start,shared.summary.end)}</h2><p>Untuk ${esc(shared.recipient)} · ${esc(shared.purpose)}</p>
  <p>Izin berlaku sampai ${new Date(shared.expires).toLocaleDateString('id-ID')}</p></section>${reportContent(shared.summary)}
  <details class="checksum"><summary>Sidik digital ringkasan</summary><p>${shared.checksum}</p></details></main>`;
}

function qrisPage() {
  return `${heading(...titles.qris,button('Buka antrean','antrean/qris','list'))}
  <section class="card"><div class="section-heading"><div><h2>${preview.length ? 'Periksa pratinjau' : 'Pilih berkas CSV'}</h2><p>${preview.length ? esc(filename) : 'Gunakan contoh agar nama kolom dan format tanggal sesuai.'}</p></div>${icon('upload')}</div>
  ${preview.length ? `<p>${preview.length} baris ditemukan. Penerimaan dan pengeluaran masuk antrean untuk diperiksa.</p>
    <ul class="timeline">${preview.slice(0,5).map(row => `<li><strong>${money(row.amount)}</strong><span>${dateLabel(row.date)} · ${row.type === 'in' ? 'Uang masuk' : 'Perlu ditandai'}${row.note ? ' · ' + esc(row.note) : ''}</span></li>`).join('')}</ul>
    <div class="actions"><button class="button primary" data-action="import">${icon('check')} Masukkan ke antrean</button><button class="button secondary" data-action="reset-import">Ganti berkas</button></div>`
    : `<div class="file-drop"><span class="empty-mark">${icon('upload')}</span><label class="file-trigger"><input type="file" id="qris-file" accept=".csv,text/csv"><span class="button secondary">Pilih berkas mutasi</span></label><small>Maksimal 500 baris, 250 KB</small></div>
      <button data-action="sample" class="button secondary">${icon('download')} Unduh contoh CSV</button>`}</section>`;
}
function queuePage() {
  const rows = pending().filter(item => inboxFilter === 'all' || item.source === inboxFilter);
  return `${heading(...titles.antrean)}<section class="card"><div class="pills" aria-label="Saring sumber">${[['all','Semua'],['qris','QRIS'],['iot','Perangkat IoT']].map(([key,label]) => `<a href="#antrean/${key}" ${inboxFilter === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</div>
  ${rows.length ? rows.map(item => `<article class="inbox-item"><div class="section-heading"><div><h3>${money(item.amount)}</h3><p>${dateLabel(item.date)} · ${sourceLabel[item.source]}${item.device ? ' · ' + esc(item.device) : ''}</p></div>${badge('Perlu diperiksa','warn')}</div>
  ${item.note ? `<p>${esc(item.note)}</p>` : ''}<div class="actions">${(item.type ? [item.type] : ['cost','draw']).map(type => `<button class="button ${item.type ? 'primary' : 'secondary'}" data-review="${item.id}" data-type="${type}">${item.type ? 'Catat sebagai uang masuk' : flows[type].label}</button>`).join('')}<button class="button plain" data-review="${item.id}" data-type="ignore">Abaikan</button></div></article>`).join('')
  : empty('Antrean kosong','Data yang perlu diperiksa akan muncul di sini.')}</section>`;
}
function devices() {
  const devices = new Map();
  for (const item of state.inbox.filter(item => item.source === 'iot')) {
    const last = devices.get(item.device);
    if (!last || item.received > last.received) devices.set(item.device,item);
  }
  const count = pending().filter(item => item.source === 'iot').length;
  return `${heading(...titles.perangkat,button('Periksa transaksi','antrean/iot','list','primary'))}
  <div class="split device-grid"><section class="card"><div class="section-heading"><div><h2>Perangkat yang pernah mengirim</h2><p>${count} transaksi menunggu pemeriksaan</p></div><button class="icon-button" data-action="refresh" aria-label="Muat ulang perangkat">${icon('refresh')}</button></div>
  ${devices.size ? [...devices].map(([name,item]) => `<div class="device-line"><span class="flow-icon in">${icon('device')}</span><div><strong>${esc(name)}</strong><p>Terakhir mengirim ${new Date(item.received).toLocaleString('id-ID', { timeZone:'Asia/Jakarta' })} WIB</p></div>${badge('Data diterima','good')}</div>`).join('') : empty('Belum ada kiriman','Perangkat muncul setelah transaksi pertama diterima.')}</section>
  <section class="card"><h2>Alur data penjualan</h2><ol class="steps"><li>Perangkat kasir mengirim transaksi yang sudah dikonfirmasi.</li><li>TERANGKAS menyaring kiriman ganda dan menaruh data di antrean.</li><li>Pemilik memeriksa dan mencatat penerimaan.</li></ol>
  <details><summary>Setelan sambungan</summary><p>Gunakan sambungan HTTPS dan kunci perangkat pada pengirim.</p><code>POST /api/device/events</code><p>Isi kiriman dengan ID perangkat, ID transaksi, nominal rupiah, dan waktu transaksi.</p></details></section></div>`;
}
function settings() {
  return `${heading(...titles.akun)}<div class="split"><form id="business-form" class="card form"><h2>Nama usaha</h2><label>Nama yang ditampilkan<input name="business" maxlength="60" required value="${esc(state.business)}"></label>
  <button type="submit" class="button primary">${icon('check')} Simpan nama</button></form>
  <section class="card"><h2>Data dan sesi</h2><p>Simpan salinan catatan ke perangkat ini.</p><div class="actions"><button class="button secondary" data-action="export">${icon('download')} Unduh CSV</button>${state.demo ? '' : '<button class="button plain" data-action="logout">Keluar</button>'}</div></section></div>`;
}
function companion(entries) {
  const week = new Date(today() + 'T00:00:00Z');
  week.setUTCDate(week.getUTCDate() - 6);
  const active = entries.some(entry => !entry.deleted && entry.date >= week.toISOString().slice(0,10));
  return `${heading(...titles.pendamping)}<section class="card"><div class="section-heading"><div><h2>${esc(state.business)}</h2><p>Aktivitas mencatat selama 7 hari terakhir</p></div>${badge(active ? 'Mencatat minggu ini' : 'Belum mencatat',active ? 'good' : 'warn')}</div><p>Tampilan ini menyembunyikan nominal dan detail transaksi.</p></section>`;
}
function loginPage() {
  return `<main class="standalone login" id="main-content">${logo}${heading('Masuk ke buku kas','Gunakan kunci akses usaha untuk melanjutkan.')}
  <form id="login-form" class="card form"><label>Kunci akses<input type="password" name="key" autocomplete="current-password" required></label>
  <button type="submit" class="button secondary">Masuk ${icon('arrow')}</button></form>
  <section class="card form login-demo"><div><h2>Demo TERANGKAS</h2><p>Coba pencatatan, antrean IoT, dan uji cicilan dengan data contoh.</p></div>
  <a class="button primary" href="/demo">Coba demo tanpa kunci ${icon('arrow')}</a></section></main>`;
}

function render() {
  if (sharedId) { app.innerHTML = sharedPage(); return; }
  if (login) { app.innerHTML = loginPage(); return; }
  if (!state) {
    app.innerHTML = `<main id="main-content" class="standalone">${logo}<h1>${esc(loadError || 'Memuat buku kas…')}</h1>${loadError ? '<button class="button secondary" data-action="refresh">Coba lagi</button>' : ''}</main>`;
    return;
  }
  const page = route();
  const entries = ownerState();
  const entry = entries.find(row => row.id === detail() && !row.deleted);
  const pages = { beranda: () => home(entries), catat: choose, transaksi: () => entryForm(),
    riwayat: () => history(entries), detail: () => entryDetail(entry), ubah: () => entry ? entryForm(entry) : entryDetail(null),
    ringkasan: () => summary(entries), cicilan: () => installment(entries), bagikan: sharePage, izin: grantForm,
    qris: qrisPage, antrean: queuePage, perangkat: devices, akun: settings, pendamping: () => companion(entries) };
  if (page === 'antrean') inboxFilter = ['iot','qris'].includes(detail()) ? detail() : 'all';
  document.title = `${titles[page]?.[0] || 'Buku kas usaha'} · TERANGKAS`;
  app.innerHTML = shell((Object.hasOwn(pages,page) ? pages[page] : pages.beranda)(), page);
}

async function refresh() {
  try {
    if (sharedId) shared = await api('shared/' + sharedId);
    else {
      setState(await api('state'));
      login = false;
    }
    loadError = '';
  } catch (error) {
    if (!sharedId && error.status === 401) {
      login = true;
      state = null;
      localStorage.removeItem(cacheKey);
    } else {
      if (!sharedId) state ||= fromLocal(cacheKey,null);
      if (!error.status) online = false;
      loadError = error.status ? error.message : 'Buku kas belum bisa dimuat.';
    }
  }
  render();
}
async function flush() {
  if (!online || !queue.length || syncing || login) return;
  syncing = true;
  try {
    while (queue.length) {
      const task = queue[0];
      const result = await api('entries', task);
      setState(result);
      setQueue(queue.filter(item => item.op !== task.op));
    }
  } catch (error) {
    if (error.status === 401) {
      login = true;
      localStorage.removeItem(cacheKey);
    } else if (!error.status) online = false;
    notify(error.status ? error.message : 'Catatan menunggu sinkron.');
  } finally { syncing = false; render(); }
}
function stage(task) {
  setQueue([...queue, { ...task, op: crypto.randomUUID(), updated: new Date().toISOString() }]);
  void flush();
}
function csvRecords(source) {
  const records = [];
  const separator = source.split(/\r?\n/,1)[0].includes(';') ? ';' : ',';
  let row = [], field = '', quoted = false, closed = false;
  const pushField = () => { row.push(field.trim()); field = ''; closed = false; };
  const pushRow = () => { pushField(); if (row.some(Boolean)) records.push(row); row = []; };
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else field += char;
    } else if (char === separator) pushField();
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i++;
      pushRow();
    } else if (char === '"' && !field && !closed) quoted = true;
    else if (char === '"' || (closed && char.trim())) throw new Error('Ada tanda kutip CSV yang belum sesuai.');
    else field += char;
  }
  if (quoted) throw new Error('Ada tanda kutip CSV yang belum ditutup.');
  pushRow();
  return records;
}
function parseCsv(content) {
  const [headers = [], ...rows] = csvRecords(content.replace(/^\uFEFF/, ''));
  const columns = headers.map(value => value.toLowerCase());
  const required = ['tanggal','jenis','nominal'];
  if (!required.every(name => columns.includes(name))) throw new Error('Kolom wajib: tanggal, jenis, dan nominal. Unduh contoh CSV untuk formatnya.');
  if (!rows.length || rows.length > 500) throw new Error('Berkas harus berisi 1 sampai 500 transaksi.');
  return rows.map((row,index) => {
    const get = name => row[columns.indexOf(name)] || '';
    const date = get('tanggal'), kind = get('jenis').toLowerCase(), digits = get('nominal');
    const amount = Number(digits);
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0,10) !== date || date > today() ||
      !['masuk','keluar'].includes(kind) || !/^\d+$/.test(digits) || amount < 1 || amount > 1e12) {
      throw new Error(`Periksa tanggal, jenis dan nominal pada baris ${index + 2}.`);
    }
    return { date, type: kind === 'masuk' ? 'in' : null, amount, note: get('catatan'), reference: get('referensi') };
  });
}
function download(name, lines) {
  const encode = cell => '"' + String(cell ?? '').replace(/^[=+@\-]/,"'$&").replaceAll('"','""') + '"';
  const href = URL.createObjectURL(new Blob(['\ufeff', lines.map(row => row.map(encode).join(',')).join('\r\n')], { type:'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(href),1000);
}

app.addEventListener('change', async event => {
  const target = event.target;
  if (target.dataset.input === 'current-month' && target.value && target.value <= today().slice(0,7)) {
    currentMonth = target.value;
    render();
  }
  if (target.id === 'qris-file' && target.files.length) {
    try {
      const file = target.files[0];
      if (file.size > 250000) throw new Error('Berkas terlalu besar. Pilih CSV hingga 250 KB.');
      preview = parseCsv(await file.text());
      filename = file.name;
      render();
    } catch (error) { target.value = ''; notify(error.message); }
  }
});

app.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const submit = event.submitter;
  const fields = Object.fromEntries(new FormData(form));
  if (submit) submit.disabled = true;
  try {
    switch (form.id) {
      case 'login-form':
        await api('login', { key: fields.key });
        await refresh();
        await flush();
        break;
      case 'entry-form': {
        const amount = Number(fields.amount.replaceAll('.',''));
        if (!Number.isSafeInteger(amount) || amount < 1 || amount > 1e12) throw new Error('Isi nominal antara Rp1 dan Rp1 triliun.');
        const id = form.dataset.id || crypto.randomUUID();
        stage({ id, action:'save', input:{ ...fields, amount, type: form.dataset.type } });
        go(form.dataset.id ? 'detail/' + id : 'riwayat');
        notify(online ? 'Catatan disimpan.' : 'Disimpan di perangkat. Menunggu sinkron.');
        break;
      }
      case 'range-form':
        if (fields.start > fields.end || fields.start < months(24,fields.end)[0]) throw new Error('Pilih urutan bulan yang benar, maksimal 24 bulan.');
        range = fields;
        render();
        break;
      case 'simulation-form':
        if (Number(fields.first) >= Number(fields.second)) throw new Error('Penurunan kedua harus lebih besar dari yang pertama.');
        simulation = Object.fromEntries(Object.entries(fields).map(([key,value]) => [key,Number(value)]));
        render();
        notify('Skenario diperbarui.');
        break;
      case 'grant-form': {
        if (queue.length) throw new Error('Tunggu catatan selesai disinkronkan sebelum berbagi.');
        const grant = await api('share', { ...fields, days:Number(fields.days), consent:fields.consent === 'on' });
        state.grants.unshift(grant);
        go('bagikan');
        notify(juryDemo ? 'Izin demo dibuat. Buka pratinjau di browser ini.' : 'Izin dibuat. Salin tautan untuk dibagikan.');
        break;
      }
      case 'business-form':
        setState(await api('business',{ business:fields.business }));
        render();
        notify('Nama usaha disimpan.');
        break;
    }
  } catch (error) { notify(error.message); }
  finally { if (submit) submit.disabled = false; }
});
app.addEventListener('click', async event => {
  const target = event.target.closest('button[data-action], button[data-digit], button[data-history], button[data-delete], button[data-copy], button[data-revoke], button[data-review]');
  if (!target) return;
  const { action, digit, history, delete: deletion, copy, revoke, review, type } = target.dataset;
  target.disabled = true;
  try {
    if (digit) {
      const input = document.querySelector('#amount');
      const value = input.value.replace(/[^0-9]/g,'');
      input.value = digit === 'Hapus' ? value.slice(0,-1) : (value+digit).slice(0,13);
    } else if (history) {
      historyFilter = history;
      render();
    } else if (deletion && confirm('Hapus catatan ini dari arus kas?')) {
      const entry = ownerState().find(row => row.id === deletion);
      if (entry) stage({ id:deletion, action:'delete', input:{ date:entry.date } });
      go('riwayat');
      notify('Catatan dihapus.');
    } else if (copy) {
      const url = new URL(sharePath + copy,location.origin).href;
      try { await navigator.clipboard.writeText(url); notify('Tautan disalin.'); }
      catch { prompt('Salin tautan ringkasan',url); }
    } else if (revoke && confirm('Cabut izin? Penerima tidak akan dapat membuka tautan lagi.')) {
      setState(await api('share/' + revoke + '/revoke',{}));
      render();
      notify('Izin dicabut.');
    } else if (review) {
      setState(await api('inbox/' + review,{ type }));
      render();
      notify(type === 'ignore' ? 'Baris diabaikan.' : 'Transaksi ditambahkan ke buku kas.');
    } else switch (action) {
      case 'period': {
        const picker = document.querySelector('.period-picker');
        picker.hidden = !picker.hidden;
        if (!picker.hidden) picker.querySelector('input').focus();
        break;
      }
      case 'menu': menuOpen = !menuOpen; profileOpen = false; render(); document.querySelector('[data-action=menu]')?.focus(); break;
      case 'profile': profileOpen = !profileOpen; menuOpen = false; render(); document.querySelector('[data-action=profile]')?.focus(); break;
      case 'print': window.print(); break;
      case 'refresh': online = navigator.onLine; await refresh(); await flush(); break;
      case 'sync': online = navigator.onLine; await flush(); break;
      case 'sample':
        download('contoh-mutasi-qris.csv', [['tanggal','jenis','nominal','catatan','referensi'],[today(),'masuk','85000','Penjualan QRIS','contoh-001'],[today(),'keluar','45000','Pembelian','contoh-002']]);
        break;
      case 'reset-import': preview = []; filename = ''; render(); break;
      case 'import': {
        const result = await api('import',{ rows:preview });
        setState(result.state);
        preview = [];
        filename = '';
        go('antrean/qris');
        notify(`${result.added} baris masuk antrean. ${result.duplicates} baris ganda dilewati.`);
        break;
      }
      case 'export':
        download('catatan-terangkas.csv', [['Tanggal','Jenis','Nominal','Kategori','Catatan','Asal data'],...ownerState().filter(row => !row.deleted).map(row => [row.date,flows[row.type].label,row.amount,row.category,row.note,sourceLabel[row.source]])]);
        break;
      case 'logout':
        if (queue.length) throw new Error('Sinkronkan perubahan sebelum keluar.');
        await api('logout',{});
        localStorage.removeItem(cacheKey);
        state = null;
        login = true;
        go('beranda');
        render();
        break;
    }
  } catch (error) { notify(error.message === 'Failed to fetch' ? 'Fitur ini memerlukan sambungan internet.' : error.message); }
  finally { target.disabled = false; }
});
window.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || (!menuOpen && !profileOpen)) return;
  const trigger = menuOpen ? 'menu' : 'profile';
  menuOpen = false;
  profileOpen = false;
  render();
  document.querySelector(`[data-action="${trigger}"]`)?.focus();
});
window.addEventListener('hashchange', () => { menuOpen = false; profileOpen = false; render(); window.scrollTo(0,0); document.querySelector('#main-content')?.focus({ preventScroll:true }); });
window.addEventListener('online', async () => { online = true; await refresh(); await flush(); });
window.addEventListener('offline', () => { online = false; render(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
await refresh();
await flush();
