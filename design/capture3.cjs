// Fase 1 v3 — recaptura dirigida dos bloqueados. Uso: node design/capture3.cjs
const { chromium } = require('playwright');
const path = require('path');
const BASE = 'http://localhost:3000';
const OUT = path.join(__dirname, 'screens');
async function clean(page) { await page.evaluate(() => document.querySelectorAll('nextjs-portal').forEach((n) => n.remove())).catch(() => {}); }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const log = [];

  // 1) LOGIN: esqueci-senha — lista botoes/links visiveis e clica no que casar
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(2500);
  const texts = await page.evaluate(() =>
    Array.from(document.querySelectorAll('button, a')).map((e) => (e.innerText || '').trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 40)
  ).catch(() => []);
  log.push('login botoes/links: ' + JSON.stringify(texts));
  let clicked = false;
  for (const rx of [/esqueci/i, /recuperar/i]) {
    const loc = page.getByText(rx).first();
    if (await loc.count().catch(() => 0)) { await loc.click().catch(() => {}); clicked = true; break; }
  }
  log.push('esqueci clicado=' + clicked);
  await page.waitForTimeout(900);
  const dialogs = await page.locator('[role="dialog"]').count().catch(() => 0);
  log.push('dialogs apos clique=' + dialogs);
  if (dialogs > 0) { await clean(page); await page.screenshot({ path: path.join(OUT, 'login-esqueci-senha-modal.png') }); log.push('shot login-esqueci-senha-modal.png'); }
  await page.keyboard.press('Escape').catch(() => {});

  // 2) DASHBOARD: despeja botoes do header/sidebar
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(3500);
  const btns = await page.evaluate(() =>
    Array.from(document.querySelectorAll('button')).slice(0, 40).map((b) => ({
      t: (b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40),
      al: b.getAttribute('aria-label') || '',
      slot: b.getAttribute('data-slot') || '',
      html: b.innerHTML.slice(0, 120),
    }))
  ).catch(() => []);
  log.push('dashboard botoes: ' + JSON.stringify(btns, null, 1));

  // tenta avatar por seletores amplos
  const avatarSels = [
    'button[data-slot="dropdown-menu-trigger"]',
    'header button:last-of-type',
    'button:has-text("U")',
  ];
  let opened = false;
  for (const sel of avatarSels) {
    const loc = page.locator(sel).first();
    if (await loc.count().catch(() => 0)) {
      await loc.click().catch(() => {}); await page.waitForTimeout(900);
      if (await page.locator('[role="menu"]').count().catch(() => 0)) { opened = true; log.push('menu abriu via ' + sel); break; }
    }
  }
  log.push('user menu abriu=' + opened);
  if (opened) {
    await clean(page); await page.screenshot({ path: path.join(OUT, 'dashboard-user-menu.png') }); log.push('shot dashboard-user-menu.png');
    const sw = page.getByText(/trocar de conta/i).first();
    if (await sw.count().catch(() => 0)) {
      await sw.click().catch(() => {}); await page.waitForTimeout(900);
      await clean(page); await page.screenshot({ path: path.join(OUT, 'dashboard-account-switcher.png') }); log.push('shot dashboard-account-switcher.png');
    }
    await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(400);
    await page.keyboard.press('Escape').catch(() => {});
  }

  // 3) TEMA: procura botao icone na sidebar (apos o titulo Meus Envelopes)
  const themeCands = page.locator('button').filter({ has: page.locator('svg') });
  const n = await themeCands.count().catch(() => 0);
  log.push('botoes com svg=' + n);
  // estrategia: clica no primeiro botao-icone do header da sidebar e compara classe html dark
  const before = await page.evaluate(() => document.documentElement.className).catch(() => '');
  for (let i = 0; i < Math.min(n, 8); i++) {
    const b = themeCands.nth(i);
    const box = await b.boundingBox().catch(() => null);
    if (!box || box.x > 400 || box.y > 120) continue;
    await b.click().catch(() => {}); await page.waitForTimeout(700);
    const after = await page.evaluate(() => document.documentElement.className).catch(() => '');
    log.push(`candidato ${i} classe: "${before}" -> "${after}"`);
    if (after !== before && /dark|light/.test(after + before)) {
      await clean(page);
      await page.screenshot({ path: path.join(OUT, 'dashboard-dark.png'), fullPage: true });
      log.push('shot dashboard-dark.png');
      break;
    }
    await b.click().catch(() => {}); await page.waitForTimeout(400); // reverte se nao era tema
  }
  console.log(log.join('\n'));
  await browser.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
