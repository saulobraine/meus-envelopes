// Fase 2 — screenshots pós-redesign (-redesign). Uso: node design/capture-redesign.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = 'http://localhost:3000';
const OUT = path.join(__dirname, 'screens');
async function clean(page) { await page.evaluate(() => document.querySelectorAll('nextjs-portal').forEach((n) => n.remove())).catch(() => {}); }
async function full(page, file) { await clean(page); await page.screenshot({ path: path.join(OUT, file), fullPage: true }); console.log('[capturado]', file); }
async function view(page, file) { await clean(page); await page.screenshot({ path: path.join(OUT, file), fullPage: false }); console.log('[capturado]', file); }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const go = async (r, w = 2600) => { await page.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}); await page.waitForTimeout(w); };
  const click = async (re) => {
    const l = page.getByRole('button', { name: re }).first();
    if (await l.count().catch(() => 0)) { await l.click().catch(() => {}); await page.waitForTimeout(900); return true; }
    const t = page.getByText(re).first();
    if (await t.count().catch(() => 0)) { await t.click().catch(() => {}); await page.waitForTimeout(900); return true; }
    return false;
  };

  await go('/login'); await full(page, 'login-redesign.png');
  await page.getByRole('tab', { name: /cadastrar/i }).first().click().catch(() => {});
  await page.waitForTimeout(700); await full(page, 'login-cadastro-redesign.png');
  await page.getByRole('tab', { name: /entrar/i }).first().click().catch(() => {});
  await page.waitForTimeout(500);
  if (await click(/esqueceu/i)) { await view(page, 'login-esqueci-senha-modal-redesign.png'); await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(400); }

  await go('/dashboard', 3800); await full(page, 'dashboard-redesign.png');
  const fb = page.locator('.fixed.bottom-6 button').first();
  if (await fb.count().catch(() => 0)) { await fb.click().catch(() => {}); await page.waitForTimeout(1000); await view(page, 'dashboard-transacao-dialog-redesign.png'); await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(400); }

  await go('/envelopes'); await full(page, 'envelopes-redesign.png');
  if (await click(/adicionar envelope/i)) { await view(page, 'envelopes-novo-envelope-modal-redesign.png'); await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(400); }

  await go('/transacoes'); await full(page, 'transacoes-redesign.png');
  if (await click(/nova transa/i)) { await view(page, 'transacoes-nova-transacao-modal-redesign.png'); await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(400); }

  await go('/transacoes/importacoes'); await full(page, 'importacoes-redesign.png');
  if (await click(/nova importa/i)) { await view(page, 'importacoes-nova-importacao-modal-redesign.png'); await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(400); }

  await go('/contas-pendentes'); await full(page, 'contas-pendentes-redesign.png');
  await go('/pagamentos-recorrentes'); await full(page, 'pagamentos-recorrentes-redesign.png');
  await go('/planejamento'); await full(page, 'planejamento-redesign.png');
  await go('/configuracoes'); await full(page, 'configuracoes-redesign.png');
  await go('/shared/overview'); await full(page, 'shared-overview-redesign.png');

  await ctx.close();
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  await mp.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await mp.waitForTimeout(2200); await full(mp, 'login-mobile-redesign.png');
  await mp.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await mp.waitForTimeout(3200); await full(mp, 'dashboard-mobile-redesign.png');
  await mctx.close();
  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
