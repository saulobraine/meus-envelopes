jest.mock("@/lib/prisma", () => ({
  prisma: {
    transaction: {
      aggregate: jest.fn(),
    },
  },
}));

jest.mock("@/lib/supabase/server", () => ({
  getAuthenticatedUser: jest.fn(),
}));

import { getDashboardOverview } from "@/app/_actions/dashboard/getDashboardOverview";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";

describe("Server Actions - Dashboard (getDashboardOverview)", () => {
  const mockUser = { id: "user-dashboard-123" };

  beforeEach(() => {
    jest.clearAllMocks();
    (getAuthenticatedUser as jest.Mock).mockResolvedValue({ user: mockUser });
  });

  it("deve calcular o resumo financeiro com receitas, despesas e saldo geral", async () => {
    // Ordem de chamadas do prisma.transaction.aggregate no DashboardOverviewService:
    // 1. current income
    // 2. current expenses
    // 3. previous income
    // 4. previous expenses
    // 5. scheduled receivable
    // 6. balanceCalculator.calculateTotal -> incomeCalculator.calculateTotal
    // 7. balanceCalculator.calculateTotal -> expenseCalculator.calculateTotal
    // 8. calculators.balanceCalculator.calculateTotal() para o generalBalance final (income + expenses)
    (prisma.transaction.aggregate as jest.Mock)
      .mockResolvedValueOnce({ _sum: { amount: 500000 } }) // current income: R$ 5.000,00
      .mockResolvedValueOnce({ _sum: { amount: 200000 } }) // current expenses: R$ 2.000,00
      .mockResolvedValueOnce({ _sum: { amount: 400000 } }) // prev income: R$ 4.000,00
      .mockResolvedValueOnce({ _sum: { amount: 150000 } }) // prev expenses: R$ 1.500,00
      .mockResolvedValueOnce({ _sum: { amount: 50000 } })  // scheduled receivable: R$ 500,00
      // para generalBalance final:
      .mockResolvedValueOnce({ _sum: { amount: 1000000 } }) // total income
      .mockResolvedValueOnce({ _sum: { amount: 400000 } }); // total expenses

    const overview = await getDashboardOverview("this-month");

    expect(overview.monthlyIncome).toBe(500000);
    expect(overview.monthlyExpenses).toBe(200000);
    // totalBalance = income + expenses (expenses é negativo internamente no calculation) => 500000 - 200000 = 300000
    expect(overview.totalBalance).toBe(300000);
    expect(overview.amountToReceive).toBe(50000);
    expect(overview.generalBalance).toBe(600000); // 1000000 - 400000

    // Variações percentuais
    expect(overview.incomeChange.isPositive).toBe(true);
    expect(overview.incomeChange.stringValue).toBe("+25.0%");
  });

  it("deve lidar com períodos zerados sem gerar erro de divisão por zero", async () => {
    (prisma.transaction.aggregate as jest.Mock).mockResolvedValue({
      _sum: { amount: null },
    });

    const overview = await getDashboardOverview("7-days");

    expect(overview.monthlyIncome).toBe(0);
    expect(overview.monthlyExpenses).toBe(0);
    expect(overview.totalBalance).toBe(0);
    expect(overview.amountToReceive).toBe(0);
    expect(overview.generalBalance).toBe(0);
    expect(overview.incomeChange.value).toBe(0);
  });
});
