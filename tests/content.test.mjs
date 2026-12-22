import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getYoutubeID, getYoutubeThumb, getPostHref, parsePage } from '../lib/content.ts';

const id = 'dQw4w9WgXcQ';
test('YouTube URLs accept watch, share, shorts, embeds and live links', () => {
  for (const url of [
    `https://www.youtube.com/watch?t=20&v=${id}`,
    `https://youtu.be/${id}?si=sample`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube.com/live/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
  ]) assert.equal(getYoutubeID(url), id);
});
test('YouTube rejects unrelated hosts and invalid video IDs', () => {
  for (const url of [null, '', 'not a URL', `https://evil.test/watch?v=${id}`, `https://youtube.com.evil.test/watch?v=${id}`, 'https://youtube.com/watch?v=invalid']) assert.equal(getYoutubeID(url), null);
});
test('Thumbnail uses a standard YouTube image with a validated ID', () => {
  assert.equal(getYoutubeThumb(`https://youtu.be/${id}`), `https://img.youtube.com/vi/${id}/hqdefault.jpg`);
  assert.equal(getYoutubeThumb('invalid'), null);
});
test('Article route uses category slug, not category display name', () => {
  assert.equal(getPostHref({ categorySlug: 'fiqih-praktis', slug: 'artikel-baru' }), '/fiqih-praktis/artikel-baru');
  assert.equal(getPostHref({ slug: 'artikel-baru' }), '/berita/artikel-baru');
});
test('Pagination safely normalizes malformed query values', () => {
  for (const page of [undefined, '', '0', '-1', '0.5', '2.5', 'Infinity', '1e8', ['2'], '9999999999999999999']) assert.equal(parsePage(page), 1);
  assert.equal(parsePage('3'), 3);
});
