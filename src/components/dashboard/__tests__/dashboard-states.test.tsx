/**
 * Parte A — estados visiveis do dashboard redesenhado:
 * loading (skeleton animate-pulse), empty (graficos sem dados) e
 * erro (OverviewCards zera e mantem cards). Implementacao existente:
 * regressao comportamental. Mocks seguem o padrao dos testes de chart.
 */
jest.mock("@/app/_actions/dashboard/getDashboardOverview", () => ({
  getDashboardOverview: jest.fn(),
}));

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(() => ({
    user: { id: "test-user-123", email: "test@example.com" },
    isAuthenticated: true,
    loading: false,
  })),
}));

jest.mock("@/lib/currency", () => ({
  formatCurrency: jest.fn((value: number) => `R$ ${(value / 100).toFixed(2)}`),
}));

jest.mock("@/lib/utils", () => {
  const actual = jest.requireActual("@/lib/utils");
  return {
    ...actual,
    ColorUtility: {
      getTrendColorClass: jest.fn(() => "text-green-500"),
      getValueColorClass: jest.fn(() => "text-green-500"),
    },
  };
});

jest.mock("recharts", () => ({
  AreaChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Area: ({ dataKey }: { dataKey: string }) => <div data-testid={`area-${dataKey}`} />,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: ({ dataKey }: { dataKey: string }) => <div data-testid={`bar-${dataKey}`} />,
  XAxis: () => <div data-testid="xaxis" />,
  YAxis: () => <div data-testid="yaxis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Cell: () => <div data-testid="cell" />,
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

jest.mock("@/components/ui/chart", () => ({
  ChartConfig: {},
  ChartContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="chart-container">{children}</div>
  ),
  ChartTooltip: () => <div data-testid="chart-tooltip" />,
}));

jest.mock("@/components/ui/card", () => {
  const actual = jest.requireActual("@/components/ui/card");
  return actual;
});

import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { OverviewCards } from "@/components/dashboard/OverviewCards";
import { FinancialChart } from "@/components/dashboard/FinancialChart";
import { StackedBarChart } from "@/components/dashboard/StackedBarChart";
import { getDashboardOverview } from "@/app/_actions/dashboard/getDashboardOverview";

const mockOverview = getDashboardOverview as jest.Mock;

const ZERO_DATA = {
  totalBalance: 0,
  monthlyIncome: 0,
  monthlyExpenses: 0,
  amountToReceive: 0,
  generalBalance: 0,
  incomeChange: { value: 0, isPositive: true, stringValue: "0%" },
  expensesChange: { value: 0, isPositive: true, stringValue: "0%" },
  balanceChange: { value: 0, isPositive: true, stringValue: "0%" },
};

describe("Dashboard — loading (OverviewCards skeleton)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("mostra 4 cards skeleton com animate-pulse enquanto carrega", () => {
    mockOverview.mockReturnValue(new Promise(() => {})); // nunca resolve
    const { container } = render(<OverviewCards />);
    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(4);
    expect(screen.queryByText(/saldo líquido/i)).toBeNull();
  });

  it("erro na action: nao quebra, volta aos cards zerados (sem skeleton)", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    mockOverview.mockRejectedValue(new Error("User not authenticated."));
    render(<OverviewCards />);
    await waitFor(() => expect(screen.getByText(/saldo líquido/i)).toBeInTheDocument());
    expect(screen.getAllByText("R$ 0.00").length).toBeGreaterThan(0);
    expect(document.querySelectorAll(".animate-pulse")).toHaveLength(0);
    spy.mockRestore();
  });

  it("sucesso: sai do skeleton e exibe metricas formatadas", async () => {
    mockOverview.mockResolvedValue({
      ...ZERO_DATA,
      totalBalance: 300000,
      monthlyIncome: 500000,
      monthlyExpenses: 200000,
    });
    render(<OverviewCards />);
    await waitFor(() => expect(screen.getByText(/entradas/i)).toBeInTheDocument());
    expect(screen.getByText(/saldo líquido/i)).toBeInTheDocument();
    expect(screen.getByText(/saídas/i)).toBeInTheDocument();
    expect(screen.getByText(/a receber/i)).toBeInTheDocument();
    expect(screen.getByText(/saldo geral/i)).toBeInTheDocument();
    expect(document.querySelectorAll(".animate-pulse")).toHaveLength(0);
  });
});

describe("Dashboard — empty (graficos sem dados)", () => {
  it("FinancialChart sem dados mostra estado vazio", () => {
    render(<FinancialChart initialChartData={[]} envelopes={[]} />);
    expect(screen.getByText(/nenhum dado disponível/i)).toBeInTheDocument();
  });

  it("StackedBarChart sem dados mostra estado vazio", () => {
    render(<StackedBarChart initialChartData={[]} envelopes={[]} />);
    expect(screen.getByText(/nenhum dado disponível/i)).toBeInTheDocument();
  });
});
