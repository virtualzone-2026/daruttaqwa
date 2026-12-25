import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kirimPendaftaran } from '../app/actions/email.ts';

const registration = () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({ namaSantri: 'Calon Santri Uji', tanggalLahir: '2012-02-29', namaWali: 'Wali Uji', whatsapp: '08123456789', alamat: 'Alamat Uji' })) form.set(key, value);
  return form;
};
test('Registration requires address as well as names, date and phone', async () => {
  const form = registration(); form.delete('alamat');
  assert.equal((await kirimPendaftaran(form)).success, false);
});
test('Registration rejects impossible dates and invalid phone numbers', async () => {
  for (const [key, value] of [['tanggalLahir', '2013-02-29'], ['tanggalLahir', '2999-01-01'], ['whatsapp', 'invalid']]) {
    const form = registration(); form.set(key, value);
    const result = await kirimPendaftaran(form);
    assert.equal(result.success, false);
    assert.match(result.message, /tidak valid/);
  }
});
test('Missing Resend key returns a controlled error instead of crashing module import', async () => {
  const original = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    const result = await kirimPendaftaran(registration());
    assert.equal(result.success, false);
    assert.match(result.message, /belum dikonfigurasi/);
  } finally {
    if (original !== undefined) process.env.RESEND_API_KEY = original;
  }
});

test('Form action reports validation errors without returning personal data', async () => {
  const { kirimPendaftaranForm } = await import('../app/actions/email.ts');
  const form = registration();
  form.delete('alamat');
  const result = await kirimPendaftaranForm({ success: null, message: '' }, form);
  assert.equal(result.success, false);
  assert.match(result.message, /Data belum lengkap/);
  assert.deepEqual(Object.keys(result).sort(), ['message', 'success']);
  assert.doesNotMatch(JSON.stringify(result), /Calon Santri Uji|Wali Uji|08123456789/);
});

test('Form action sends one escaped email to an isolated mock and handles provider rejection', async (t) => {
  const { kirimPendaftaranForm } = await import('../app/actions/email.ts');
  const saved = Object.fromEntries(['RESEND_API_KEY', 'REGISTRATION_FROM_EMAIL', 'REGISTRATION_TO_EMAIL'].map(key => [key, process.env[key]]));
  const requests = [];
  let reject = false;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(String(url), 'https://api.resend.com/emails');
    assert.equal(options.method, 'POST');
    requests.push(JSON.parse(options.body));
    const payload = reject ? { name: 'validation_error', message: 'Mock rejection', statusCode: 400 } : { id: 'mock-registration' };
    return new Response(JSON.stringify(payload), { status: reject ? 400 : 200, headers: { 'Content-Type': 'application/json' } });
  });
  try {
    process.env.RESEND_API_KEY = 're_test_only_not_a_real_key';
    process.env.REGISTRATION_FROM_EMAIL = 'Registration <registration@example.test>';
    process.env.REGISTRATION_TO_EMAIL = 'admin@example.test';
    const form = registration();
    form.set('alamat', '<Alamat & Fiktif>');
    const previous = { success: null, message: '' };
    const success = await kirimPendaftaranForm(previous, form);
    assert.equal(success.success, true);
    assert.equal(requests.length, 1);
    assert.deepEqual(requests[0].to, ['admin@example.test']);
    assert.match(requests[0].html, /&lt;Alamat &amp; Fiktif&gt;/);
    assert.doesNotMatch(requests[0].html, /<Alamat & Fiktif>/);
    reject = true;
    const failure = await kirimPendaftaranForm(previous, form);
    assert.equal(failure.success, false);
    assert.match(failure.message, /belum dapat dikirim/);
    assert.equal(requests.length, 2);
  } finally {
    for (const [key, val] of Object.entries(saved)) {
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
  }
});
