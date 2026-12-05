import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const source = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const built = route => source('.vercel/output/static/' + (route === '/' ? '' : route.slice(1) + '/') + 'index.html');
const anchors = html => [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
  .map(([, href, body]) => ({ href, label: body.replace(/<[^>]*>/g, '').trim() }));
const navigation = (html, className) => {
  const block = html.match(new RegExp(`<nav\\b[^>]*class="${className}"[^>]*>([\\s\\S]*?)<\\/nav>`));
  assert(block, className);
  return [...block[1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, body]) => ({
    href, label: body.replace(/<[^>]*>/g, '').trim(), icon: body.match(/class="ph ph-([a-z-]+)"/)?.[1],
  }));
};
const aboutNavigation = [
  { href: '/', label: 'Home', icon: 'house' },
  { href: '/about#contact', label: 'Contact', icon: 'envelope-simple' },
  { href: '/links', label: 'Links', icon: 'link' },
];
const linksNavigation = [
  { href: '/support', label: 'Support', icon: 'tip-jar' },
  { href: '/about', label: 'About', icon: 'user' },
];
const supportNavigation = [
  { href: '/links', label: 'Links', icon: 'link' },
  { href: '/', label: 'Home', icon: 'house' },
];

test('index atmosphere preserves semantic links and FS stays static', async () => {
  const index = await built('/');
  assert.deepEqual(anchors(index), [
    { href: '/about', label: 'About Me' }, { href: '/fs', label: 'Fox Space' }, { href: '/support', label: 'Support' },
  ]);
  const fs = await built('/fs');
  assert.match(fs, /Under development/);
  assert.deepEqual(anchors(fs), [{ href: '/', label: 'Home' }]);
  assert.match(index, /Phoxy \/ Fox/);
  assert.doesNotMatch(index, /<h1[^>]*>Phoxy Fox<\/h1>/);
  assert.match(index, /data-physics-toggle/);
  assert.match(index, /data-audio-panel/);
  assert.match(index, /data-index-field/);
  assert.doesNotMatch(index, /<pre|audio-note|approved audio asset|type="checkbox"/);
  assert.match(index, /ph-wind/);
  assert.match(index, /data-global-mute[^>]*aria-label="Mute all audio"[^>]*aria-pressed="false"/);
  for (const id of ['interface-volume','ambience-volume']) {
    assert.match(index, new RegExp(`<label for="${id}"`));
    assert.match(index, new RegExp(`<input id="${id}"[^>]*type="range"[^>]*min="0"[^>]*max="100"[^>]*step="1"`));
  }
  for (const html of [fs]) {
    assert.doesNotMatch(html.replace(/<!--[\s\S]*?-->/g, ''), /<canvas|<form|class="[^"]*(?:load-enter|visual-enter)|data-textmode|<audio/i);
    assert.match(html, /<h1\b/);
  }
  const css = await source('src/styles/indexAtmosphere.css');
  assert.match(css, /:focus-visible/);
  assert.match(css, /max-width: 600px/);
  assert.doesNotMatch(css, /animation:|transition:|@keyframes/);
  assert.match(css, /Space Grotesk Variable/);
  assert.match(css, /output\s*\{[^}]*Adwaita Mono/);
  assert.match(css, /::-webkit-slider-thumb/);
  assert.match(css, /::-moz-range-thumb/);
  assert.match(css, /forced-colors: active/);
  assert.match(css, /48rem/);assert.match(css, /min-height: 3.5rem/);
  assert.match(css, /1.125rem/);assert.match(css, /translate\(-50%, -50%\)/);
});

test('portfolio retains content and unique section anchors at its new route', async () => {
  const html = await built('/about');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'IDs must be unique');
  for (const id of ['top', 'about', 'projects', 'work', 'contact', 'interests', 'gallery']) assert(ids.includes(id), id);
  assert.match(html, /About Me - Phoxy Fox/);
  assert.match(html, /data-scout-button/);
  assert.match(html, /<sunset-parallax/);
  assert.match(html, /data-contact-message/);
  assert.deepEqual(navigation(html, 'main-nav'), aboutNavigation);
  assert.deepEqual(navigation(await built('/links'), 'page-nav'), linksNavigation);
});

test('all approved routes and internal anchor destinations resolve over local HTTP', { skip: !process.env.SITE_TEST_URL }, async () => {
  const base = process.env.SITE_TEST_URL;
  const pages = new Map();
  for (const route of ['/', '/about', '/fs', '/links', '/support']) {
    const response = await fetch(new URL(route, base));
    assert.equal(response.status, 200, route);
    pages.set(route, await response.text());
  }
  for (const [route, html] of pages) {
    for (const { href } of anchors(html)) {
      const target = new URL(href, new URL(route, base));
      if (target.origin !== new URL(base).origin) continue;
      assert(pages.has(target.pathname), `${route} links to ${target.pathname}`);
      if (target.hash) assert(pages.get(target.pathname).includes(`id="${target.hash.slice(1)}"`), href);
    }
  }
  assert.match(pages.get('/support'), /data-fiat-support/);
  assert.match(pages.get('/support'), /data-crypto-support/);
  assert.deepEqual(navigation(pages.get('/about'), 'main-nav'), aboutNavigation);
  assert.deepEqual(navigation(pages.get('/links'), 'page-nav'), linksNavigation);
  assert.deepEqual(navigation(pages.get('/support'), 'page-nav'), supportNavigation);
});
