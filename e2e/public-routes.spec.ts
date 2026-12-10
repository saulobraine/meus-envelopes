import { test, expect } from "@playwright/test";

/**
 * Rotas sob (app) nao tem middleware de auth no layout:
 * renderizam no cliente e as Server Actions falham sem sessao
 * (getAuthenticatedUser lanca "User not authenticated.").
 * Os estados reais observados sao skeleton -> cards/empty zerados,
 * nao redirect para /login. Estes specs documentam esse comportamento
 * real em vez de forcar sessao ou inventar credenciais.
 */
const APP_ROUTES: Array<{ path: string; label: RegExp }> = [
  { path: "/dashboard", label: /meus envelopes/i },
  { path: "/envelopes", label: /meus envelopes/i },
  { path: "/transacoes", label: /meus envelopes/i },
];

for (const route of APP_ROUTES) {
  test.describe(`Rota app ${route.path} (sem sessao)`, () => {
    test("renderiza o shell do DashboardLayout sem redirect forcado", async ({ page, isMobile }) => {
      await page.goto(route.path);
      // URL permanece na rota (sem middleware de auth no layout (app)).
      await expect(page).toHaveURL(new RegExp(route.path.replace(/\//g, "\\/")));
      if (isMobile) {
        // sidebar off-canvas no mobile: links existem no DOM, mas ocultos
        await expect(page.getByRole("link", { name: /visão geral/i })).toBeHidden();
      } else {
        await expect(page.getByText(route.label).first()).toBeVisible();
      }
    });

    test("links da sidebar presentes", async ({ page, isMobile }) => {
      await page.goto(route.path);
      const visao = page.getByRole("link", { name: /visão geral/i });
      const envelopes = page.getByRole("link", { name: /envelopes/i }).first();
      const transacoes = page.getByRole("link", { name: /transações/i });
      if (isMobile) {
        // sidebar mobile e sheet off-canvas: links so existem apos abrir
        await page.getByRole("button", { name: /toggle sidebar/i }).click();
        await expect(visao).toBeVisible();
        await expect(envelopes).toBeVisible();
        await expect(transacoes).toBeVisible();
      } else {
        await expect(visao).toBeVisible();
        await expect(envelopes).toBeVisible();
        await expect(transacoes).toBeVisible();
      }
    });
  });
}

test.describe("Navegacao basica entre telas publicas", () => {
  test("login -> tabs -> voltar para Entrar mantem URL /login", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("tab", { name: /cadastrar/i }).click();
    await expect(page.getByPlaceholder("Seu Nome")).toBeVisible();
    await page.getByRole("tab", { name: /entrar/i }).click();
    await expect(page.getByPlaceholder("••••••••")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
