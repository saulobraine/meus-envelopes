import React from "react";
import { render, screen } from "@testing-library/react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";

const mockPathname = jest.fn(() => "/dashboard");
jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
}));

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(() => ({
    user: { id: "1", name: "João Silva", email: "joao@exemplo.com" },
    loading: false,
    signOut: jest.fn(),
    isAuthenticated: true,
  })),
}));

jest.mock("@/components/dashboard/OverviewCards", () => ({
  OverviewCards: () => <div data-testid="overview-cards" />,
}));
jest.mock("@/components/dashboard/FinancialChart", () => ({
  FinancialChart: () => <div data-testid="financial-chart" />,
}));
jest.mock("@/components/dashboard/StackedBarChart", () => ({
  StackedBarChart: () => <div data-testid="stacked-chart" />,
}));
jest.mock("@/components/dashboard/PeriodSelector", () => ({
  PeriodSelector: () => <div data-testid="period-selector" />,
}));
jest.mock("@/components/transactions/TransactionDialog", () => ({
  TransactionDialog: () => <div data-testid="transaction-dialog" />,
}));

/**
 * Parte A — navegacao da sidebar do redesign:
 * link ativo recebe bg-primary + font-semibold + rounded-xl;
 * demais ficam muted. Rotas conforme menuItems do DashboardLayout.
 */
describe("DashboardLayout — sidebar ativa (redesign)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPathname.mockReturnValue("/dashboard");
  });

  it("marca 'Visão Geral' como ativo quando pathname=/dashboard", () => {
    mockPathname.mockReturnValue("/dashboard");
    render(<DashboardLayout><div>x</div></DashboardLayout>);
    const active = screen.getByRole("link", { name: /visão geral/i });
    expect(active).toHaveAttribute("href", "/dashboard");
    expect(active).toHaveClass("bg-primary", "text-primary-foreground", "font-semibold", "rounded-xl");
    expect(active.className).not.toContain("text-muted-foreground");
  });

  it("marca 'Transações' como ativo quando pathname=/transacoes; demais nao", () => {
    mockPathname.mockReturnValue("/transacoes");
    render(<DashboardLayout><div>x</div></DashboardLayout>);
    const transacoes = screen.getByRole("link", { name: /transações/i });
    expect(transacoes).toHaveClass("bg-primary", "font-semibold");
    const geral = screen.getByRole("link", { name: /visão geral/i });
    expect(geral).toHaveClass("text-muted-foreground");
    expect(geral.className).not.toContain("bg-primary ");
  });

  it("todos os 6 itens do menu renderizam com hrefs esperados", () => {
    render(<DashboardLayout><div>x</div></DashboardLayout>);
    const expected: Array<[RegExp, string]> = [
      [/visão geral/i, "/dashboard"],
      [/envelopes/i, "/envelopes"],
      [/transações/i, "/transacoes"],
      [/contas a receber/i, "/contas-pendentes"],
      [/pagamentos recorrentes/i, "/pagamentos-recorrentes"],
      [/configurações/i, "/configuracoes"],
    ];
    for (const [name, href] of expected) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    }
  });

  it("responsividade testavel: dica Ctrl+E existe mas escondida no mobile (hidden sm:flex)", () => {
    render(<DashboardLayout><div>x</div></DashboardLayout>);
    const hint = screen.getByText(/dica: use/i).closest("div") as HTMLElement;
    expect(hint).toHaveClass("hidden", "sm:flex", "rounded-full");
  });
});
