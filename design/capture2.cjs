// Fase 1 v2 — capturas completas. Uso (da raiz do repo): node design/capture2.cjs
// Playwright local via npm install --no-save playwright && npx playwright install chromium
// Nenhum form submetido. Nenhuma credencial usada. Apenas cliques que abrem UI.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:3000';
const OUT = path.join(__dirname, 'screens');
fs.mkdirSync(OUT, { recursive: true });
const R = { routes: {}, shots: [], blocked: [] };

const ok = (f) => { R.shots.push(f); console.log(`[capturado] ${f}`); };
const blocked = (item, why) => { R.blocked.push({ item, why }); console.log(`[bloqueado] ${item} — ${why}`); };

async function clean(page) {
  await page.evaluate(() => document.querySelectorAll('nextjs-portal').forEach((n) => n.remove())).catch(() => {});
}
async function full(page, file) {
  await clean(page);
  await page.screenshot({ path: path.join(OUT, file), fullPage: true });
  ok(file);
}
async function view(page, file) {
  await clean(page);
  await page.screenshot({ path: path.join(OUT, file), fullPage: false });
  ok(file);
}
async function goto(page, route, settle = 2800) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(settle);
  R.routes[route] = page.url().replace(BASE, '');
  console.log(`rota ${route} -> ${R.routes[route]}`);
}
async function clickText(page, re, what) {
  const loc = page.getByRole('button', { name: re }).first();
  if (await loc.count().catch(() => 0)) { await loc.click().catch(() => {}); await page.waitForTimeout(900); return true; }
  const loc2 = page.getByText(re).first();
  if (await loc2.count().catch(() => 0)) { await loc2.click().catch(() => {}); await page.waitForTimeout(900); return true; }
  console.log(`  (gatilho nao encontrado: ${what})`);
  return false;
}
async function closeDialog(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(500);
}

(async () => {
  const browser = await chromium.launch();

  // ============ DESKTOP ============
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // LOGIN (publica)
  await goto(page, '/login');
  await full(page, 'login.png');
  const tab = page.getByRole('tab', { name: /cadastrar/i }).first();
  if (await tab.count().catch(() => 0)) {
    await tab.click().catch(() => {}); await page.waitForTimeout(800);
    await full(page, 'login-cadastro.png');
    await page.getByRole('tab', { name: /entrar/i }).first().click().catch(() => {});
    await page.waitForTimeout(600);
  } else blocked('login-cadastro.png', 'tab Cadastrar nao renderizou');
  if (await clickText(page, /esqueci/i, 'ForgotPasswordDialog')) {
    await view(page, 'login-esqueci-senha-modal.png');
    await closeDialog(page);
  } else blocked('login-esqueci-senha-modal.png', 'link Esqueci minha senha nao encontrado');

  // DASHBOARD
  await goto(page, '/dashboard', 4000);
  await full(page, 'dashboard.png');
  // user dropdown
  const avatarBtn = page.locator('button:has([data-slot="avatar-fallback"]), button:has(img[alt^="@"])').first();
  if (await avatarBtn.count().catch(() => 0)) {
    await avatarBtn.click().catch(() => {}); await page.waitForTimeout(700);
    await view(page, 'dashboard-user-menu.png');
    if (await clickText(page, /trocar de conta/i, 'AccountSwitcher')) {
      await view(page, 'dashboard-account-switcher.png');
      await page.keyboard.press('Escape').catch(() => {});
    } else blocked('dashboard-account-switcher.png', 'item Trocar de conta nao encontrado no menu');
    await closeDialog(page);
  } else blocked('dashboard-user-menu.png', 'botao avatar nao localizado');
  // floating menu + (nova entrada) -> TransactionDialog
  const fb = page.locator('.fixed.bottom-6 button').first();
  if (await fb.count().catch(() => 0)) {
    await fb.click().catch(() => {}); await page.waitForTimeout(1000);
    if (await page.locator('[role="dialog"]').count().catch(() => 0)) {
      await view(page, 'dashboard-transacao-dialog.png');
      await closeDialog(page);
    } else blocked('dashboard-transacao-dialog.png', 'FloatingMenu nao abriu dialog');
  } else blocked('dashboard-transacao-dialog.png', 'botoes flutuantes nao localizados');
  // dark mode
  const themeBtn = page.getByRole('button', { name: /toggle theme/i }).first();
  if (await themeBtn.count().catch(() => 0)) {
    await themeBtn.click().catch(() => {}); await page.waitForTimeout(900);
    await full(page, 'dashboard-dark.png');
    await themeBtn.click().catch(() => {}); await page.waitForTimeout(600);
  } else blocked('dashboard-dark.png', 'ThemeToggle nao localizado');

  // ENVELOPES
  await goto(page, '/envelopes');
  await full(page, 'envelopes.png');
  if (await clickText(page, /novo envelope|adicionar envelope/i, 'AddEnvelopeDialog')) {
    await view(page, 'envelopes-novo-envelope-modal.png'); await closeDialog(page);
  } else blocked('envelopes-novo-envelope-modal.png', 'botao Novo Envelope nao encontrado');
  if (await clickText(page, /editar/i, 'EditEnvelopeDialog')) {
    await view(page, 'envelopes-editar-modal.png'); await closeDialog(page);
  } else blocked('envelopes-editar-modal.png', 'sem envelope/registros para editar (empty state)');

  // TRANSACOES
  await goto(page, '/transacoes');
  await full(page, 'transacoes.png');
  if (await clickText(page, /nova transa|adicionar transa/i, 'TransactionDialog add')) {
    await view(page, 'transacoes-nova-transacao-modal.png'); await closeDialog(page);
  } else blocked('transacoes-nova-transacao-modal.png', 'botao Nova Transacao nao encontrado');
  if (await clickText(page, /editar/i, 'TransactionDialog edit')) {
    await view(page, 'transacoes-editar-modal.png'); await closeDialog(page);
  } else blocked('transacoes-editar-modal.png', 'sem transacao/registros para editar');

  // IMPORTACOES
  await goto(page, '/transacoes/importacoes');
  await full(page, 'importacoes.png');
  if (await clickText(page, /nova importa|importar/i, 'ImportTransactionsDialog')) {
    await view(page, 'importacoes-nova-importacao-modal.png'); await closeDialog(page);
  } else blocked('importacoes-nova-importacao-modal.png', 'botao Nova Importacao nao encontrado');

  // CONTAS PENDENTES (3 tabs)
  await goto(page, '/contas-pendentes');
  await full(page, 'contas-pendentes.png');
  if (await clickText(page, /novo receb|nova conta/i, 'AddReceivableDialog')) {
    await view(page, 'contas-pendentes-novo-recebivel-modal.png'); await closeDialog(page);
  } else blocked('contas-pendentes-novo-recebivel-modal.png', 'botao nao encontrado');
  const svcTab = page.getByRole('tab', { name: /servi/i }).first();
  if (await svcTab.count().catch(() => 0)) {
    await svcTab.click().catch(() => {}); await page.waitForTimeout(1200);
    await full(page, 'contas-pendentes-servicos.png');
    if (await clickText(page, /novo servi|adicionar servi/i, 'AddServiceDialog')) {
      await view(page, 'contas-pendentes-novo-servico-modal.png'); await closeDialog(page);
    } else blocked('contas-pendentes-novo-servico-modal.png', 'botao nao encontrado');
  }
  const cliTab = page.getByRole('tab', { name: /cliente/i }).first();
  if (await cliTab.count().catch(() => 0)) {
    await cliTab.click().catch(() => {}); await page.waitForTimeout(1200);
    await full(page, 'contas-pendentes-clientes.png');
    if (await clickText(page, /novo cliente|adicionar cliente/i, 'AddClientDialog')) {
      await view(page, 'contas-pendentes-novo-cliente-modal.png'); await closeDialog(page);
    } else blocked('contas-pendentes-novo-cliente-modal.png', 'botao nao encontrado');
  }

  // PAGAMENTOS RECORRENTES
  await goto(page, '/pagamentos-recorrentes');
  await full(page, 'pagamentos-recorrentes.png');
  if (await clickText(page, /novo pagamento|novo recorrente/i, 'AddRecurringPaymentDialog')) {
    await view(page, 'pagamentos-recorrentes-novo-modal.png'); await closeDialog(page);
  } else blocked('pagamentos-recorrentes-novo-modal.png', 'botao nao encontrado');

  // PLANEJAMENTO / CONFIGURACOES
  await goto(page, '/planejamento'); await full(page, 'planejamento.png');
  await goto(page, '/configuracoes'); await full(page, 'configuracoes.png');

  // SHARED (placeholders)
  await goto(page, '/shared/overview'); await full(page, 'shared-overview.png');
  await goto(page, '/shared/members'); await full(page, 'shared-members.png');
  await goto(page, '/shared/settings'); await full(page, 'shared-settings.png');

  // redirects puros
  await goto(page, '/'); await goto(page, '/cadastro');
  await ctx.close();

  // ============ MOBILE 390x844 ============
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  await goto(mp, '/login'); await full(mp, 'login-mobile.png');
  const mtab = mp.getByRole('tab', { name: /cadastrar/i }).first();
  if (await mtab.count().catch(() => 0)) {
    await mtab.click().catch(() => {}); await mp.waitForTimeout(800);
    await full(mp, 'login-cadastro-mobile.png');
  } else blocked('login-cadastro-mobile.png', 'tab nao renderizou no mobile');
  await goto(mp, '/dashboard', 4000); await full(mp, 'dashboard-mobile.png');
  await goto(mp, '/envelopes'); await full(mp, 'envelopes-mobile.png');
  await goto(mp, '/transacoes'); await full(mp, 'transacoes-mobile.png');
  await goto(mp, '/contas-pendentes'); await full(mp, 'contas-pendentes-mobile.png');
  await goto(mp, '/pagamentos-recorrentes'); await full(mp, 'pagamentos-recorrentes-mobile.png');
  await goto(mp, '/planejamento'); await full(mp, 'planejamento-mobile.png');
  await goto(mp, '/configuracoes'); await full(mp, 'configuracoes-mobile.png');
  await mctx.close();
  await browser.close();

  fs.writeFileSync(path.join(__dirname, 'capture-results.json'), JSON.stringify(R, null, 2));
  console.log(`\nTOTAL capturados=${R.shots.length} bloqueados=${R.blocked.length}`);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
