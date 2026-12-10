// Fase 1 — capturas pré-redesign. Uso: node design/capture.cjs
// Playwright global (npx playwright 1.65.2). Sem credenciais inventadas.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:3000';
const OUT = path.join(__dirname, 'screens');
fs.mkdirSync(OUT, { recursive: true });

const shots = [];
function log(name, status, extra = '') {
  shots.push({ name, status, extra });
  console.log(`[${status}] ${name} ${extra}`);
}

async function shot(page, file, fullPage = true) {
  await page.screenshot({ path: path.join(OUT, file), fullPage });
}

(async () => {
  const browser = await chromium.launch();
  const results = {};

  // ---------- DESKTOP 1440x900 ----------
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // /login (aba Entrar)
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  results.loginFinalUrl = page.url();
  results.loginTitle = await page.title().catch(() => '');
  results.loginHasErrorBoundary = await page.locator('text=Something went wrong').count().catch(() => 0);
  await shot(page, 'login.png');
  log('login.png', 'capturado', `url=${page.url()}`);

  // aba Cadastrar (clique real na tab)
  const signupTab = page.getByRole('tab', { name: /cadastrar/i }).first();
  if (await signupTab.count().catch(() => 0)) {
    await signupTab.click().catch(() => {});
    await page.waitForTimeout(800);
    await shot(page, 'login-cadastro.png');
    log('login-cadastro.png', 'capturado');
  } else {
    log('login-cadastro.png', 'bloqueado', 'tab Cadastrar nao encontrada (possivel erro de env Supabase)');
  }

  // ForgotPasswordDialog a partir da aba Entrar
  const loginTab = page.getByRole('tab', { name: /entrar/i }).first();
  if (await loginTab.count().catch(() => 0)) {
    await loginTab.click().catch(() => {});
    await page.waitForTimeout(500);
  }
  const forgot = page.getByText(/esqueci|esqueceu/i).first();
  if (await forgot.count().catch(() => 0)) {
    await forgot.click().catch(() => {});
    await page.waitForTimeout(800);
    await shot(page, 'login-esqueci-senha-modal.png', false);
    log('login-esqueci-senha-modal.png', 'capturado');
  } else {
    log('login-esqueci-senha-modal.png', 'bloqueado', 'link de recuperacao nao encontrado');
    await page.keyboard.press('Escape').catch(() => {});
  }

  // rota protegida sem sessao -> documenta redirect
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1000);
  results.dashboardUnauthUrl = page.url();
  await shot(page, 'dashboard-sem-sessao.png');
  log('dashboard-sem-sessao.png', page.url().includes('/login') ? 'capturado (redirect p/ login)' : 'capturado', `url=${page.url()}`);

  // demais rotas protegidas: registra redirect final (1 screenshot basta p/ provar; nao polui pasta)
  const protectedRoutes = ['/', '/cadastro', '/envelopes', '/transacoes', '/transacoes/importacoes',
    '/contas-pendentes', '/pagamentos-recorrentes', '/planejamento', '/configuracoes',
    '/shared/overview', '/shared/members', '/shared/settings'];
  results.redirects = {};
  for (const r of protectedRoutes) {
    await page.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(600);
    results.redirects[r] = page.url();
    console.log(`redirect ${r} -> ${page.url()}`);
  }
  await ctx.close();

  // ---------- MOBILE 390x844 ----------
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mpage = await mctx.newPage();
  await mpage.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await mpage.waitForTimeout(1500);
  await shot(mpage, 'login-mobile.png');
  log('login-mobile.png', 'capturado', `url=${mpage.url()}`);
  const mSignup = mpage.getByRole('tab', { name: /cadastrar/i }).first();
  if (await mSignup.count().catch(() => 0)) {
    await mSignup.click().catch(() => {});
    await mpage.waitForTimeout(800);
    await shot(mpage, 'login-cadastro-mobile.png');
    log('login-cadastro-mobile.png', 'capturado');
  }
  await mctx.close();
  await browser.close();

  fs.writeFileSync(path.join(__dirname, 'capture-results.json'), JSON.stringify({ results, shots }, null, 2));
  console.log('\nDONE', JSON.stringify(results, null, 2));
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
