import React from "react";
import { render, screen } from "@testing-library/react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(() => ({
    user: { id: "1", name: "João Silva", email: "joao@exemplo.com" },
    loading: false,
    signOut: jest.fn(),
    isAuthenticated: true,
  })),
}));

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(() => "/dashboard"),
}));

jest.mock("@/components/dashboard/OverviewCards", () => ({
  OverviewCards: () => <div data-testid="overview-cards">Overview</div>,
}));
jest.mock("@/components/dashboard/FinancialChart", () => ({
  FinancialChart: () => <div data-testid="financial-chart">Chart</div>,
}));
jest.mock("@/components/dashboard/StackedBarChart", () => ({
  StackedBarChart: () => <div data-testid="stacked-chart">Stacked</div>,
}));
jest.mock("@/components/dashboard/PeriodSelector", () => ({
  PeriodSelector: () => <div data-testid="period-selector">Period</div>,
}));
jest.mock("@/components/transactions/TransactionDialog", () => ({
  TransactionDialog: () => <div data-testid="transaction-dialog">Dialog</div>,
}));

/**
 * Redesign Stitch (Fase 2) — DashboardLayout:
 * dica Ctrl+E em pill rounded-full border bg-card shadow suave (sm:flex),
 * links da sidebar rounded-xl, contas compartilhadas rounded-xl.
 */
describe("DashboardLayout — redesign Stitch", () => {
  it("dica de atalho vira pill rounded-full com sombra do redesign", () => {
    render(
      <DashboardLayout>
        <div>conteudo</div>
      </DashboardLayout>
    );
    const hint = screen.getByText(/Dica: Use/).closest("div") as HTMLElement;
    expect(hint).toBeTruthy();
    expect(hint).toHaveClass(
      "hidden",
      "rounded-full",
      "border",
      "bg-card",
      "px-3",
      "py-1.5",
      "sm:flex"
    );
    expect(hint.className).toContain("shadow-[0_1px_3px_rgba(15,23,42,0.04)]");
    const kbd = hint.querySelector("kbd") as HTMLElement;
    expect(kbd).toHaveClass("rounded-md", "bg-muted", "font-medium", "text-foreground");
    expect(kbd).toHaveTextContent("Ctrl + E");
  });

  it("links da sidebar usam rounded-xl (nao rounded-lg)", () => {
    render(
      <DashboardLayout>
        <div>conteudo</div>
      </DashboardLayout>
    );
    const links = document.querySelectorAll("a.rounded-xl");
    expect(links.length).toBeGreaterThan(0);
    document.querySelectorAll("a.rounded-lg").forEach((el) => {
      // botoes/avatares circulares podem manter rounded-full; links de nav nao
      if (el.getAttribute("href")) expect(el).toHaveClass("rounded-xl");
    });
  });
});
