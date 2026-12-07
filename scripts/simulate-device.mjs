import { randomUUID } from 'node:crypto';

const base = process.env.TERANGKAS_URL || 'http://localhost:3000';
const token = process.env.DEVICE_TOKEN || 'terangkas-local-device';
const amount = Number(process.argv[2] || 65000);
const eventId = process.argv[3] || randomUUID();
const response = await fetch(new URL('/api/device/events', base), {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ device_id: 'kasir-demo', event_id: eventId, amount, occurred_at: new Date().toISOString() })
});
console.log(response.status, await response.text());
if (!response.ok) process.exitCode = 1;
