import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasArtworkPixels } from '../themes/fox-space-component/javascripts/discourse/lib/fs-artwork.js';

test('initialized transparent buffers are not painted artwork', () => {
  assert.equal(hasArtworkPixels(new Uint8Array(256), [0, 0, 0]), false);
});

test('cleared dark and light buffers retain the fallback', () => {
  for (const background of [[0, 0, 0], [237, 230, 215]]) {
    const pixels = new Uint8Array(Array(64).fill([...background, 255]).flat());
    assert.equal(hasArtworkPixels(pixels, background), false);
  }
});

test('a few noisy pixels do not hide the fallback', () => {
  assert.equal(hasArtworkPixels(new Uint8Array(Array(15).fill([255, 120, 0, 255]).flat()), [0, 0, 0]), false);
});

test('visible glyph pixels establish paint on both palette backgrounds', () => {
  const pixels = new Uint8Array(Array(16).fill([255, 120, 0, 255]).flat());
  assert.equal(hasArtworkPixels(pixels, [0, 0, 0]), true);
  assert.equal(hasArtworkPixels(pixels, [237, 230, 215]), true);
});
