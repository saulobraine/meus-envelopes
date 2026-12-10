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

type Period =
  | "7-days"
  | "this-month"
  | "last-month"
  | "3-months"
  | "6-months"
  | "12-months"
  | "all-time";

const aggregate = prisma.transaction.aggregate as jest.Mock;

function mockSums(income: number, expense: number) {
  aggregate.mockResolvedValue({ _sum: { amount: income } });
  // distinguish income vs expense by where.type via implementation
  aggregate.mockImplementation(async (args: { where: { type: string } }) => ({
    _sum: { amount: args.where.type === "INCOME" ? income : expense },
  }));
}

describe("Server Actions - Dashboard periods (getDashboardOverview)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getAuthenticatedUser as jest.Mock).mockResolvedValue({
      user: { id: "user-periods-1" },
    });
    mockSums(100000, 40000);
  });

  const periods: Period[] = [
    "7-days",
    "last-month",
    "3-months",
    "6-months",
    "12-months",
    "all-time",
  ];

  it.each(periods)("exercita estrategias de periodo e anterior: %s", async (period) => {
    const overview = await getDashboardOverview(period);

    expect(overview.monthlyIncome).toBe(100000);
    expect(overview.monthlyExpenses).toBe(40000);
    expect(overview.totalBalance).toBe(60000);
    expect(overview.generalBalance).toBe(60000);
    // percentage vs previous (same mocked sums) => 0%
    expect(overview.incomeChange.value).toBe(0);
    expect(typeof overview.amountToReceive).toBe("number");
  });

  it("all-time usa balance total como amountToReceive (sem receivable agendado)", async () => {
    const overview = await getDashboardOverview("all-time");
    expect(overview.amountToReceive).toBe(100000 - 40000);
    // nenhuma chamada com status SCHEDULED
    const scheduledCalls = aggregate.mock.calls.filter(
      (c: [{ where: Record<string, unknown> }]) => c[0].where.status === "SCHEDULED"
    );
    expect(scheduledCalls).toHaveLength(0);
  });

  it("periodo invalido cai para default this-month / previous month", async () => {
    const overview = await getDashboardOverview(
      "invalid-period" as unknown as Period
    );
    expect(overview.monthlyIncome).toBe(100000);
    expect(overview.totalBalance).toBe(60000);
  });

  it("propaga erro quando usuario nao autenticado", async () => {
    (getAuthenticatedUser as jest.Mock).mockRejectedValueOnce(
      new Error("User not authenticated.")
    );
    await expect(getDashboardOverview("this-month")).rejects.toThrow(
      "User not authenticated."
    );
  });
});
