import { test, expect } from "@playwright/test";

test.describe("Login redesenhado", () => {
  test("renderiza marca, card e tabs Entrar/Cadastrar", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText("Meus Envelopes")).toBeVisible();
    await expect(page.getByRole("tab", { name: /entrar/i })).toBeVisible();
    await expect(page.getByRole("tab", { name: /cadastrar/i })).toBeVisible();
    await expect(page.getByPlaceholder("seu.email@exemplo.com")).toBeVisible();
    await expect(page.getByPlaceholder("••••••••")).toBeVisible();
    await expect(page.getByRole("button", { name: /entrar com e-mail/i })).toBeVisible();
  });

  test("tab Cadastrar mostra formulario de cadastro", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("tab", { name: /cadastrar/i }).click();
    await expect(page.getByPlaceholder("Seu Nome")).toBeVisible();
    await expect(page.getByPlaceholder(/mínimo 6 caracteres/i)).toBeVisible();
    await expect(page.getByPlaceholder(/repita sua senha/i)).toBeVisible();
  });

  test("toggle de senha alterna visibilidade", async ({ page }) => {
    await page.goto("/login");
    const password = page.getByPlaceholder("••••••••");
    await expect(password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: /ver senha/i }).click();
    await expect(password).toHaveAttribute("type", "text");
  });

  test("validacao: submit vazio nao chama login e mostra erros", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /entrar com e-mail/i }).click();
    await expect(page.getByText(/e-mail é obrigatório/i)).toBeVisible();
    await expect(page.getByText(/a senha deve ter no mínimo 6 caracteres/i)).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  // BUG REAL (pre-existente ao redesign, nao corrigido aqui por regra da tarefa):
  // o <form> do LoginForm nao tem noValidate, entao a validacao nativa HTML5
  // (type=email + validity.typeMismatch=true) bloqueia o submit antes do
  // zodResolver rodar — a mensagem "Insira um e-mail válido" nunca aparece
  // para e-mail malformado (so aparece para campo vazio, que passa no HTML5).
  // Evidencia: probe em browser real — apos fill("nao-e-email") validity =
  // false/typeMismatch=true, form.noValidate=false, nenhum POST, nenhuma
  // mensagem de erro renderizada. Correcao sugerida (produto): noValidate no form.
  test.fixme("validadores exibem erro para e-mail invalido (bloqueado por bug HTML5/sem noValidate)", async ({ page }) => {
    await page.goto("/login");
    await page.getByPlaceholder("seu.email@exemplo.com").fill("nao-e-email");
    await page.getByPlaceholder("••••••••").fill("senha123");
    await page.getByRole("button", { name: /entrar com e-mail/i }).click();
    await expect(page.getByText(/insira um e-mail válido/i)).toBeVisible();
  });

  test("modal esqueci-senha abre e fecha pelo Cancelar", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /esqueceu sua senha/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/recuperação de senha/i)).toBeVisible();
    await expect(dialog.getByPlaceholder("seu.email@exemplo.com")).toBeVisible();
    await dialog.getByRole("button", { name: /cancelar/i }).click();
    await expect(dialog).toBeHidden();
  });
});
