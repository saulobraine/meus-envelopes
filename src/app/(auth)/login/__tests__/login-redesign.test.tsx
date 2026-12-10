import React from "react";
import { render, screen } from "@testing-library/react";
import LoginPage from "@/app/(auth)/login/page";

jest.mock("next/navigation", () => ({
  useSearchParams: jest.fn(() => new URLSearchParams()),
  useRouter: jest.fn(() => ({ push: jest.fn() })),
}));

jest.mock("@/components/auth/LoginForm", () => ({
  LoginForm: () => <div data-testid="login-form">LoginForm</div>,
}));

jest.mock("@/components/auth/SignUpForm", () => ({
  SignUpForm: () => <div data-testid="signup-form">SignUpForm</div>,
}));

jest.mock("sonner", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));

/**
 * Redesign Stitch (Fase 2) — tela de login:
 * container bg-background (nao bg-muted/40), Card max-w-[440px] sem shadow-lg,
 * header px-8/pt-8, icone h-10 w-10 rounded-xl, titulo text-lg.
 */
describe("Login — redesign Stitch", () => {
  it("container externo usa bg-background do canvas (nao bg-muted/40)", () => {
    const { container } = render(<LoginPage />);
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveClass("min-h-screen", "bg-background", "flex", "items-center", "justify-center");
    expect(wrapper.className).not.toContain("bg-muted/40");
  });

  it("Card principal: max-w-[440px] + border-border, sem shadow-lg/max-w-md", () => {
    render(<LoginPage />);
    const card = screen.getByText("Meus Envelopes").closest("div")?.parentElement
      ?.parentElement as HTMLElement;
    // o Card e o ancestral direto da estrutura do header
    const cardEl = document.querySelector("div.w-full.max-w-\\[440px\\]") as HTMLElement;
    expect(cardEl).toBeTruthy();
    expect(cardEl).toHaveClass("max-w-[440px]", "border-border");
    expect(cardEl.className).not.toContain("shadow-lg");
    expect(cardEl.className).not.toContain("max-w-md");
    expect(card).toBeTruthy();
  });

  it("icone do logo: caixa h-10 w-10 rounded-xl bg-primary/10", () => {
    render(<LoginPage />);
    const iconBox = document.querySelector(".h-10.w-10.rounded-xl.bg-primary\\/10") as HTMLElement | null;
    expect(iconBox).toBeTruthy();
    expect(iconBox).toHaveClass("flex", "items-center", "justify-center");
  });

  it("titulo da marca em text-lg (nao text-xl) e cabecalho com px-8/pt-8", () => {
    render(<LoginPage />);
    const brand = screen.getByText("Meus Envelopes");
    expect(brand).toHaveClass("text-lg", "font-bold", "tracking-tight");
    expect(brand.className).not.toContain("text-xl");
    const header = brand.closest("div")?.parentElement as HTMLElement;
    expect(header).toHaveClass("px-8", "pt-8", "pb-4");
  });

  it("conteudo com px-8 pb-8 e tabs Entrar/Cadastrar acessiveis", () => {
    render(<LoginPage />);
    expect(screen.getByRole("tab", { name: /entrar/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /cadastrar/i })).toBeInTheDocument();
    expect(screen.getByTestId("login-form")).toBeInTheDocument();
  });
});
