import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const source = readFileSync(new URL('../themes/fox-space-component/javascripts/discourse/lib/fs-preferences.js', import.meta.url), 'utf8').replaceAll('export ', '');
function harness(initial, blocked = false) {
  let stored = initial;
  const root = { dataset: {} };
  const context = { document: { documentElement: root }, window: { dispatchEvent() {} }, Event,
    localStorage: { getItem() { if (blocked) throw Error(); return stored; }, setItem(_key, v) { if (blocked) throw Error(); stored = v; } } };
  runInNewContext(source + ';globalThis.api = {readPreferences, savePreference, applyPreferences};', context);
  return { ...context.api, root, stored: () => stored };
}
test('malformed and untrusted values fall back safely', () => {
  for (const initial of ['bad', 'null', '{"density":"tiny","motion":"wild","art":"unknown"}']) {
    assert.equal(harness(initial).readPreferences().density, 'standard');
  }
});
test('density, motion and artwork persist independently', () => {
  const h = harness(null);
  h.savePreference('density', 'cozy'); h.savePreference('motion', 'reduced'); h.savePreference('art', 'off');
  assert.deepEqual(JSON.parse(h.stored()), { density: 'cozy', motion: 'reduced', art: 'off' });
  assert.equal(h.root.dataset.fsDensity, 'cozy');
  h.savePreference('density', 'invalid');
  assert.equal(h.readPreferences().density, 'cozy');
});
test('unavailable storage preserves independent session choices', () => {
  const h = harness(null, true);
  h.savePreference('motion', 'reduced'); h.savePreference('density', 'compact');
  assert.equal(h.readPreferences().motion, 'reduced');
  assert.equal(h.root.dataset.fsDensity, 'compact');
});
