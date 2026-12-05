import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const source = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const built = route => source('.vercel/output/static/' + (route === '/' ? '' : route.slice(1) + '/') + 'index.html');
const anchors = html => [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
  .map(([, href, body]) => ({ href, label: body.replace(/<[^>]*>/g, '').trim() }));

test('built static entrance and FS provide ordinary ordered links without procedural visuals', async () => {
  const index = await built('/');
  assert.deepEqual(anchors(index), [
    { href: '/about', label: 'About Me' }, { href: '/fs', label: 'Fox Space' }, { href: '/support', label: 'Support' },
  ]);
  const fs = await built('/fs');
  assert.match(fs, /Under development/);
  assert.deepEqual(anchors(fs), [{ href: '/', label: 'Home' }]);
  for (const html of [index, fs]) {
    assert.doesNotMatch(html.replace(/<!--[\s\S]*?-->/g, ''), /<canvas|<form|class="[^"]*(?:load-enter|visual-enter)|data-textmode|<audio/i);
    assert.match(html, /<h1\b/);
  }
  const css = await source('src/styles/entrance.css');
  assert.match(css, /:focus-visible/);
  assert.match(css, /max-width: 600px/);
  assert.doesNotMatch(css, /animation:|transition:|@keyframes/);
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
  const nav = anchors(html);
  assert(nav.some(a => a.href === '/about#contact' && a.label === 'Contact'));
  assert(nav.some(a => a.href === '/' && a.label === 'Home'));
  const links = anchors(await built('/links'));
  assert(links.some(a => a.href === '/' && a.label === 'Home'));
  assert(links.some(a => a.href === '/about' && a.label === 'About'));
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
});
