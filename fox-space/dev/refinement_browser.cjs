// Genuine native local-runtime qualification. No fixture interception or account preference saves.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('/src/node_modules/playwright-core');
const state = JSON.parse(fs.readFileSync('/src/tmp/fox-space/fixtures.json'));
const data = JSON.parse(fs.readFileSync('/src/tmp/fox-space/refinement-browser.json'));
const surfacesOnly = process.argv.includes('--surfaces-only');
const finalCorrections = process.argv.includes('--final-corrections');
const out = '/src/tmp/fox-space/refinement-captures' + (finalCorrections ? process.argv.includes('--corrections-interactions-only') ? '/corrections-focused' : '/corrections' : surfacesOnly ? '/focused' : '');
fs.mkdirSync(out, { recursive: true, mode: 0o700 });
const result = { method: 'Authenticated native development runtime, fresh browser context, enabled themes, no safe mode or content mocks; private account labels/avatars masked in captures', checks: [], shots: [], rendered_palettes: [], errors: [], rejections: [], navigation_retries: 0, http_errors: [], blocked_writes: [], external_blocked: 0 };
const origin = 'http://localhost:3000';
let browser;
const check = (condition, label) => { assert.ok(condition, label); result.checks.push(label); };
async function main() {
  browser = await chromium.launch({ executablePath: chromium.executablePath(), headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    window.__fsRejections = [];
    window.addEventListener('unhandledrejection', event => {
      const r = event.reason;
      window.__fsRejections.push({name:r?.name,status:r?.status,statusText:r?.statusText,type:r?.responseJSON?.error_type,keys:r && typeof r === 'object' ? Object.keys(r) : [],message:typeof r === 'string' ? r : undefined});
    });
  });
  await context.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) { result.external_blocked++; return route.abort(); }
    if (!['GET', 'HEAD'].includes(req.method()) && !url.pathname.startsWith('/message-bus/') && !['/login', '/session', '/mini-profiler-resources/results'].includes(url.pathname)) {
      result.blocked_writes.push(url.pathname); return route.abort();
    }
    return route.continue();
  });
  const page = await context.newPage();
  let phase = 'native-login';
  result.error_events = [];
  page.on('pageerror', error => {
    result.errors.push(error.stack || error.message);
    result.error_events.push({phase, error:error.stack || error.message});
  });
  page.on('response', response => { if(response.status() >= 400) result.http_errors.push({phase,status:response.status(),path:new URL(response.url()).pathname.replace(/\/u\/[^/]+/, '/u/<existing-user>')}); });
  page.on('console', msg => { if (msg.type() === 'error' && /THEME|FoxSpace|fox-space|Could not find module/.test(msg.text())) result.errors.push(msg.text()); });
  await page.goto(origin + '/login');
  await page.locator('#login-account-name').fill(state.admin);
  await page.locator('#login-account-password').fill(fs.readFileSync('/src/tmp/fox-space/admin-password', 'utf8').trim());
  await page.locator('#login-button').click();
  await page.locator('#current-user').waitFor({ timeout: 30000 });
  check(true, 'Native UI login uses the existing administrator; fresh context leaves owner browser untouched');
  async function visit(url, theme = data.default_theme_id) {
    const target = new URL(url, origin); target.searchParams.set('preview_theme_id', theme);
    phase = target.pathname;
    result.rejections.push(...await page.evaluate(() => window.__fsRejections || []));
    try { await page.goto(target.href, {waitUntil:'domcontentloaded'}); }
    catch(error) {
      if (!error.message.includes('ERR_ABORTED')) throw error;
      result.navigation_retries++;
      await page.waitForTimeout(1000);
      await page.goto(target.href, {waitUntil:'domcontentloaded'});
    }
    await page.locator('.fs-wordmark').waitFor({ timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    check(await page.locator('.broken-theme-alert-banner,.theme-error-suffix').count() === 0, 'No theme warning: ' + target.pathname + ' theme ' + theme);
  }
  async function shot(name) {
    await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true, mask: [page.locator('#current-user,.names,.topic-avatar,.avatar')], maskColor:'#808080' });
    result.shots.push(name + '.png');
    console.log('Captured native view:', name);
  }
  async function resize(width, height) {
    await page.setViewportSize({ width, height });
    // Native Discourse reloads when crossing its mobile breakpoint.
    await page.waitForTimeout(2000);
    await page.waitForLoadState('load');
    await page.locator('.fs-wordmark').waitFor();
  }
  const community = data.categories.find(c => c.name === 'Community');
  const workshop = data.categories.find(c => c.name === 'Workshop');
  const afterHours = data.categories.find(c => c.name === 'After Hours');
  if (finalCorrections) {
    await require('./qualify_visual_corrections.cjs')({page,context,visit,resize,shot,check,result,data,origin});
  } else {
  for (const theme of surfacesOnly ? [] : data.themes) {
    const slug = theme.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await resize(1920, 1080);
    await visit('/categories', theme.id);
    check(await page.locator('.category-list').count() > 0 && await page.locator('.category-boxes').count() === 0, 'Native category rows: ' + theme.name);
    check(await page.locator('#fs-discovery-title').count() === 1, 'One editorial heading: ' + theme.name);
    check(await page.locator('.welcome-banner').count() === 0, 'No duplicate welcome banner: ' + theme.name);
    const rendered = await page.evaluate(() => {
      const rgb = value => value.match(/[\d.]+/g).slice(0,3).map(Number);
      const lum = value => rgb(value).map(v => {v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
      const contrast = (a,b) => (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
      const bg = getComputedStyle(document.body).backgroundColor;
      const badges = [...document.querySelectorAll('.category-list .badge-category.--style-square')].map(el => {
        const marker = getComputedStyle(el,'::before');
        return {radius:marker.borderRadius,outline:marker.outlineStyle,boundary_contrast:contrast(marker.outlineColor,bg),label_contrast:contrast(getComputedStyle(el.querySelector('.badge-category__name')).color,bg)};
      });
      const marker = document.querySelector('.category-list .badge-category.--style-square');
      const matched_rules = [];
      function inspect(rules) {
        for (const rule of rules) {
          if (rule.cssRules) inspect(rule.cssRules);
          if (!rule.selectorText || !rule.style || !/before/.test(rule.selectorText)) continue;
          try { if(marker.matches(rule.selectorText.replaceAll('::before','')) && (rule.style.borderRadius || rule.style.outline)) matched_rules.push({selector:rule.selectorText,radius:rule.style.borderRadius,priority:rule.style.getPropertyPriority('border-radius'),outline:rule.style.outline}); } catch {}
        }
      }
      for(const sheet of document.styleSheets) {try {inspect(sheet.cssRules);} catch {}}
      return {badges,matched_rules,marker_html:marker.outerHTML,canvas_count:document.querySelectorAll('.fs-art canvas').length,ready_hosts:document.querySelectorAll('.fs-art__renderer[data-ready]').length};
    });
    result.rendered_palettes.push({theme:theme.name,...rendered});
    check(rendered.badges.length >= 13 && rendered.badges.every(b=>b.radius==='0px' && b.outline==='solid' && b.boundary_contrast>=3 && b.label_contrast>=4.5), 'Rendered square markers and neutral label/boundary contrast: ' + theme.name);
    await shot(slug + '-desktop-categories');
    await resize(390, 844);
    const size = await page.evaluate(() => ({ viewport: innerWidth, scroll: document.documentElement.scrollWidth }));
    check(size.scroll <= size.viewport + 1, 'Mobile reflow: ' + theme.name);
    const emptyRowHeight = await page.locator(`.category-list-item[data-category-id="${afterHours.id}"]`).evaluate(el=>el.getBoundingClientRect().height);
    check(emptyRowHeight < 150, 'Mobile empty category does not inherit topic-row spacing: ' + theme.name);
    await shot(slug + '-mobile-categories');
  }
  await resize(1440, 1000);
  await visit('/latest');
  check(await page.locator('.topic-list th.views').count() === 1, 'Native desktop Views column retained');
  check(await page.locator('.fs-preferences').count() === 0, 'No persistent appearance strip');
  await shot('latest-desktop');
  await page.locator('.fs-appearance__button').focus(); await page.keyboard.press('Enter');
  await page.locator('#fs-density').waitFor();
  check(await page.locator('.fs-appearance-modal').count() === 1, 'Keyboard opens the native appearance modal');
  result.densities = [];
  for (const density of ['compact','standard','cozy']) {
    await page.locator('#fs-density').selectOption(density);
    result.densities.push(await page.evaluate(d => ({density:d,row:getComputedStyle(document.querySelector('.topic-list tbody tr')).height,reading:getComputedStyle(document.documentElement).getPropertyValue('--fs-reading').trim()}),density));
  }
  check(result.densities.every(d=>d.reading==='1rem') && new Set(result.densities.map(d=>d.row)).size===3, 'Three densities change native row spacing without shrinking reading text');
  await page.locator('#fs-motion').selectOption('reduced');
  await page.locator('#fs-art').selectOption('off');
  await shot('appearance-desktop');
  for(let i=0;i<8;i++) {
    await page.keyboard.press('Tab');
    check(await page.evaluate(()=>Boolean(document.activeElement.closest('.fs-appearance-modal'))), 'Keyboard focus remains in the native appearance dialog');
  }
  await page.keyboard.press('Escape'); await page.locator('#fs-density').waitFor({ state: 'detached' });
  check(await page.locator('.fs-appearance__button').evaluate(el => el === document.activeElement), 'Native modal restores keyboard focus');
  const focus = await page.locator('.fs-appearance__button').evaluate(el => {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    return {outline:s.outlineWidth,style:s.outlineStyle,width:r.width,height:r.height};
  });
  result.focus = focus;
  check(focus.style !== 'none' && parseFloat(focus.outline) >= 2, 'Keyboard focus has a visible outline');
  check(focus.width >= 44 && focus.height >= 44, 'Appearance launcher has a 44px minimum target');
  await visit(community.url); await shot('community-desktop');
  await visit(workshop.url);
  check(await page.locator('.fs-discovery-heading__intro p').innerText() === workshop.description, 'Heading uses the exact native short introduction');
  await shot('workshop-desktop');
  await visit(workshop.about);
  await shot('about-workshop-desktop');
  const aboutText = await page.locator('.topic-post .cooked').first().innerText();
  result.about_text_check = { actual_length: aboutText.length, expected_length: workshop.description.length, contains_expected: aboutText.includes(workshop.description) };
  check(aboutText.trim() === workshop.description, 'Native About first post preserves the short introduction');
  await visit(data.topic_url);
  check(await page.locator('.topic-post').count() > 0 && await page.locator('.fs-discovery-heading').count() === 0, 'Native discussion retains its own title and reading layout');
  await shot('discussion-desktop');
  await page.locator('.toggle-admin-menu').first().click();
  await page.locator('.topic-admin-pin button').click();
  await page.locator('.feature-topic').waitFor();
  await shot('native-feature-topic-dialog');
  check(await page.locator('.feature-topic .feature-section').count() > 0, 'Native pin/feature dialog is available without changing any topic pin');
  await page.keyboard.press('Escape');
  await page.locator('.topic-footer-main-buttons .create').click();
  await page.locator('.d-editor-input').waitFor();
  await shot('composer-desktop');
  // Empty composer: no text, draft or post is saved. Reload discards this ephemeral UI state.
  await visit('/categories');
  await resize(320, 800);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '320 CSS px reflow (equivalent viewport at 400% on 1280px desktop)');
  await shot('reflow-320');
  await page.locator('.fs-appearance__button').click(); await page.locator('#fs-density').waitFor(); await shot('appearance-mobile');
  await page.keyboard.press('Escape');
  await resize(390, 844);
  await visit('/latest'); await shot('latest-mobile');
  await visit(community.url); await shot('community-mobile');
  await visit(data.topic_url); await shot('discussion-mobile');
  await visit(workshop.url); await shot('workshop-mobile');
  check(await page.evaluate(() => localStorage.getItem('fox-space.visual.v1')) === JSON.stringify({density:'cozy',motion:'reduced',art:'off'}), 'Independent appearance choices persist across routes and reloads');
  const horizon = await context.newPage();
  result.horizon_control = {errors:[],http_errors:[]};
  horizon.on('pageerror',e=>result.horizon_control.errors.push(e.stack || e.message));
  horizon.on('response',r=>{if(r.status()>=400)result.horizon_control.http_errors.push({status:r.status(),path:new URL(r.url()).pathname.replace(/\/u\/[^/]+/, '/u/<existing-user>')});});
  await horizon.goto(origin+'/latest?preview_theme_id=-2');
  await horizon.locator('.topic-list').waitFor();
  check(await horizon.locator('.fs-wordmark').count()===0, 'Horizon control loads without the Fox Space component');
  await horizon.close();
  }
  await context.close();
  const anon = await browser.newContext();
  const response = await anon.request.get(origin + afterHours.url + '.json', { maxRedirects: 0 });
  check([403, 404].includes(response.status()), 'Anonymous HTTP cannot read After Hours');
  await anon.close();
  const loginChatFailure = result.http_errors.some(r=>r.phase==='native-login' && r.status===403 && r.path==='/chat/api/me/channels');
  result.unexpected_error_events = result.error_events.filter(e=>!(loginChatFailure && e.phase==='native-login' && e.error==='Object'));
  result.qualification = loginChatFailure ? 'completed with a separately recorded native login limitation' : 'completed';
  check(result.unexpected_error_events.length === 0, 'No unexpected post-login or attributed component exceptions; native login permission failure remains reported');
}
main().catch(error => { result.failure = error.message; process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close();
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ checks: result.checks.length, captures: result.shots.length, failure: result.failure, errors: result.errors, blocked_write_paths: [...new Set(result.blocked_writes)] }));
});
