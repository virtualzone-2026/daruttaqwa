// Run after npm run build: node tests/registration-form.integration.mjs
// Starts a loopback-only production build and a local fake Resend service.
// No real email, real applicant data, or production website is used.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';

const listen = async (server) => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server.address().port;
};

const messages = [];
let rejectMail = false;
const mock = createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/emails') {
    res.writeHead(404).end();
    return;
  }
  let raw = '';
  for await (const chunk of req) raw += chunk;
  messages.push(JSON.parse(raw));
  res.writeHead(rejectMail ? 400 : 200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(rejectMail
    ? { name: 'validation_error', message: 'Mock rejection', statusCode: 400 }
    : { id: 'test-registration' }));
});
const mockPort = await listen(mock);
const probe = createServer();
const port = await listen(probe);
await new Promise(resolve => probe.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const page = origin + '/pendaftaran';
const next = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], {
  env: {
    ...process.env,
    RESEND_API_KEY: 're_test_only_not_a_real_key',
    RESEND_BASE_URL: `http://127.0.0.1:${mockPort}`,
    REGISTRATION_FROM_EMAIL: 'Registration <registration@example.test>',
    REGISTRATION_TO_EMAIL: 'admin@example.test',
  },
  stdio: ['ignore', 'inherit', 'inherit'],
});

const fictional = {
  namaSantri: 'Santri Fiktif Uji',
  tanggalLahir: '2012-02-29',
  namaWali: 'Wali Fiktif Uji',
  whatsapp: '08000000000',
  alamat: 'Alamat Fiktif Uji',
};
const decode = (str = '') => str.replace(/&(?:quot|amp|lt|gt|apos|#39|#x27|#x2F|#x3D);/gi, entity => ({
  '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&apos;': "'", '&#39;': "'", '&#x27;': "'", '&#x2f;': '/', '&#x3d;': '=',
})[entity.toLowerCase()] ?? entity);
const attr = (tag, name) => decode(tag.match(new RegExp('(?:^|\\s)' + name + '="([^"]*)"', 'i'))?.[1]);

async function getPage() {
  const response = await fetch(page, { redirect: 'error' });
  assert.equal(response.status, 200);
  return response.text();
}

async function submit(fields) {
  const html = await getPage();
  const form = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/gi)]
    .map(m => m[0]).find(m => m.includes('name="namaSantri"'));
  assert.ok(form, 'registration form rendered on the server');
  const tag = form.match(/^<form\b[^>]*>/i)[0];
  assert.equal(attr(tag, 'method').toLowerCase(), 'post');
  const target = new URL(attr(tag, 'action') || page, page);
  assert.equal(target.origin, origin);
  assert.equal(target.pathname, '/pendaftaran');
  assert.equal(target.search, '');
  const body = new FormData();
  for (const [tag] of form.matchAll(/<input\b[^>]*>/gi)) {
    if (attr(tag, 'type') === 'hidden') body.append(attr(tag, 'name'), attr(tag, 'value'));
  }
  assert.ok([...body.keys()].some(k => k.startsWith('$ACTION_')), 'native Server Action metadata present');
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  const result = await fetch(target, { method: 'POST', headers: { Origin: origin }, body, redirect: 'manual' });
  assert.equal(result.status, 200);
  assert.equal(new URL(result.url).search, '', 'no form values appear in request URL');
  return result.text();
}

try {
  for (let i = 0; i < 60; i++) {
    try { await getPage(); break; } catch (error) {
      if (i === 59 || next.exitCode !== null) throw error;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  const { alamat, ...incomplete } = fictional;
  const invalid = await submit(incomplete);
  assert.match(invalid, /role="alert"[^>]*>Data belum lengkap/);
  assert.equal(messages.length, 0);
  rejectMail = true;
  const failure = await submit(fictional);
  assert.match(failure, /role="alert"[^>]*>Pendaftaran belum dapat dikirim/);
  assert.equal(messages.length, 1);
  rejectMail = false;
  const success = await submit(fictional);
  assert.match(success, /role="status"[^>]*>Pendaftaran berhasil dikirim/);
  assert.equal(messages.length, 2);
  assert.deepEqual(messages[1].to, ['admin@example.test']);
  assert.match(messages[1].html, /Santri Fiktif Uji/);
  console.log('PASS: native POST, invalid form, mock provider rejection, successful mock delivery; no real email sent.');
} finally {
  next.kill('SIGTERM');
  mock.closeAllConnections();
  await new Promise(resolve => mock.close(resolve));
}
