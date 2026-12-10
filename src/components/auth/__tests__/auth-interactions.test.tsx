import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "@/app/(auth)/login/page";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useSearchParams: jest.fn(() => new URLSearchParams()),
  useRouter: jest.fn(() => ({ push: mockPush })),
}));

jest.mock("@/app/_actions/auth", () => ({
  loginWithPassword: jest.fn(),
  registerWithPassword: jest.fn(),
}));

jest.mock("@/lib/supabase/client", () => ({
  createClient: jest.fn(() => ({
    auth: {
      resetPasswordForEmail: jest.fn().mockResolvedValue({ error: null }),
      signInWithOAuth: jest.fn().mockResolvedValue({ data: {}, error: null }),
    },
  })),
}));

jest.mock("sonner", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));

import { loginWithPassword, registerWithPassword } from "@/app/_actions/auth";

const mockLogin = loginWithPassword as jest.Mock;
const mockRegister = registerWithPassword as jest.Mock;

const EMAIL_PH = "seu.email@exemplo.com";

/**
 * Parte A — comportamento interativo do redesign (login):
 * tabs Entrar/Cadastrar, toggle de senha, validacao, loading, forgot dialog.
 * Implementacao existente: testes de regressao comportamental.
 *
 * Nota (evidencia): o campo Senha do LoginForm envolve o Input em
 * <div className="relative"> dentro do FormControl (Slot do Radix);
 * nesse arranjo o Slot nao propaga id/label ao Input, entao getByLabelText
 * nao resolve a senha — as queries abaixo usam placeholder/role, que sao
 * os seletores robustos neste jsdom. Bug de a11y registrado no relatorio.
 */
describe("Login — interacoes (redesign)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLogin.mockResolvedValue({ success: false, error: "E-mail ou senha incorretos." });
    mockRegister.mockResolvedValue({ success: false, error: "E-mail já cadastrado." });
  });

  it("tab inicial e Entrar com campos de login visiveis", () => {
    render(<LoginPage />);
    expect(screen.getByRole("tab", { name: /entrar/i })).toHaveAttribute("data-state", "active");
    expect(screen.getByPlaceholderText(EMAIL_PH)).toBeInTheDocument();
    expect(screen.getByPlaceholderText("••••••••")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /entrar com e-mail/i })).toBeInTheDocument();
  });

  it("troca para a tab Cadastrar e mostra formulario de cadastro", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.click(screen.getByRole("tab", { name: /cadastrar/i }));
    expect(await screen.findByPlaceholderText("Seu Nome")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(EMAIL_PH)).toBeInTheDocument();
    // senha ("Mínimo 6 caracteres") + confirmar ("Repita sua senha")
    expect(screen.getByPlaceholderText(/mínimo 6 caracteres/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/repita sua senha/i)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /cadastrar/i })).toHaveAttribute("data-state", "active");
  });

  it("botao 'Cadastre-se gratuitamente' leva a tab de cadastro", () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: /cadastre-se gratuitamente/i }));
    expect(screen.getByPlaceholderText("Seu Nome")).toBeInTheDocument();
  });

  it("toggle de visibilidade da senha alterna type password/text", () => {
    render(<LoginPage />);
    const password = screen.getByPlaceholderText("••••••••");
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: /ver senha/i }));
    expect(password).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: /ocultar senha/i }));
    expect(password).toHaveAttribute("type", "password");
  });

  it("validacao: submit vazio mostra erros do schema sem chamar o action", async () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: /entrar com e-mail/i }));
    expect(await screen.findByText(/e-mail é obrigatório/i)).toBeInTheDocument();
    expect(screen.getByText(/a senha deve ter no mínimo 6 caracteres/i)).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("loading: durante o submit o botao vira 'Entrando...' e desabilita", async () => {
    const user = userEvent.setup();
    let resolveLogin!: (v: { success: boolean }) => void;
    mockLogin.mockReturnValueOnce(new Promise((r) => (resolveLogin = r)));
    render(<LoginPage />);
    await user.type(screen.getByPlaceholderText(EMAIL_PH), "qa@exemplo.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "senha123");
    fireEvent.click(screen.getByRole("button", { name: /entrar com e-mail/i }));

    const btn = await screen.findByRole("button", { name: /entrando/i });
    expect(btn).toBeDisabled();

    resolveLogin({ success: false });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /entrar com e-mail/i })).not.toBeDisabled()
    );
  });

  it("erro de credenciais nao navega e reabilita o formulario", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.type(screen.getByPlaceholderText(EMAIL_PH), "qa@exemplo.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "errada123");
    fireEvent.click(screen.getByRole("button", { name: /entrar com e-mail/i }));

    await waitFor(() => expect(mockLogin).toHaveBeenCalled());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /entrar com e-mail/i })).not.toBeDisabled()
    );
    expect(mockPush).not.toHaveBeenCalledWith("/dashboard");
  });

  it("modal 'Esqueceu sua senha?' abre com titulo acessivel e fecha no Cancelar", async () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: /esqueceu sua senha/i }));

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveClass("sm:rounded-2xl");
    expect(screen.getByRole("heading", { name: /recuperação de senha/i })).toBeInTheDocument();
    expect(screen.getByText(/digite seu e-mail cadastrado/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /cancelar/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
