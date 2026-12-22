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
