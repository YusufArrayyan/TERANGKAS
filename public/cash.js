export const flows = {
  in: { label: 'Uang masuk', sign: '+', icon: 'down', categories: ['Penjualan', 'Pesanan', 'Lainnya'] },
  cost: { label: 'Biaya usaha', sign: '−', icon: 'up', categories: ['Bahan baku', 'Operasional', 'Transportasi', 'Lainnya'] },
  draw: { label: 'Ambil pribadi', sign: '−', icon: 'personal', categories: ['Kebutuhan rumah', 'Keperluan pribadi', 'Lainnya'] }
};

const rupiah = new Intl.NumberFormat('id-ID');
export const money = value => `${value < 0 ? '−' : ''}Rp${rupiah.format(Math.abs(value))}`;
export const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date());
export function months(count, anchor = today().slice(0, 7)) {
  const [year, month] = anchor.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(year, month - count + i, 1)).toISOString().slice(0, 7));
}
export const monthLabel = (key, format = 'long') => new Intl.DateTimeFormat('id-ID', { month: format, timeZone: 'UTC' }).format(new Date(key + '-01T00:00:00Z'));
export const dateLabel = day => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(day + 'T00:00:00Z'));

export function totals(entries, start, end = start) {
  const result = { in: 0, cost: 0, draw: 0, count: 0 };
  for (const entry of entries) {
    if (entry.deleted || (start && (entry.date.slice(0, 7) < start || entry.date.slice(0, 7) > end))) continue;
    result[entry.type] += entry.amount;
    result.count++;
  }
  return { ...result, business: result.in - result.cost, net: result.in - result.cost - result.draw };
}

export function report(entries, start, end) {
  const [sy, sm] = start.split('-').map(Number);
  const [ey, em] = end.split('-').map(Number);
  const period = months((ey - sy) * 12 + em - sm + 1, end);
  const matching = entries.filter(entry => !entry.deleted && entry.date.slice(0, 7) >= start && entry.date.slice(0, 7) <= end);
  const sources = {};
  for (const { source } of matching) sources[source] = (sources[source] || 0) + 1;
  return {
    start, end, sources, recordedMonths: new Set(matching.map(entry => entry.date.slice(0, 7))).size,
    monthly: period.map(month => ({ month, ...totals(matching, month) })),
    ...totals(matching)
  };
}
