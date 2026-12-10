jest.mock("@/lib/prisma", () => ({
  prisma: {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    user: { count: jest.fn() },
    envelope: {
      count: jest.fn(),
      findFirst: jest.fn(),
    },
    transaction: { count: jest.fn() },
  },
}));

import { prisma } from "@/lib/prisma";
import { GET } from "@/app/api/health/route";
import { NextResponse } from "next/server";

describe("Route Handler - API /api/health", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (NextResponse.json as jest.Mock).mockImplementation((data, init) => ({
      status: init?.status ?? 200,
      json: async () => data,
    }));
  });

  it("deve retornar status 200 e healthy quando banco e tabelas estiverem operacionais", async () => {
    (prisma.$connect as jest.Mock).mockResolvedValue(undefined);
    (prisma.$disconnect as jest.Mock).mockResolvedValue(undefined);
    (prisma.user.count as jest.Mock).mockResolvedValue(10);
    (prisma.envelope.count as jest.Mock).mockResolvedValue(5);
    (prisma.transaction.count as jest.Mock).mockResolvedValue(120);
    (prisma.envelope.findFirst as jest.Mock).mockResolvedValue({ id: "env-global-1" });

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe("healthy");
    expect(data.database.connected).toBe(true);
    expect(data.database.tables.users).toBe(10);
    expect(data.database.tables.envelopes).toBe(5);
    expect(data.database.tables.transactions).toBe(120);
    expect(data.database.globalEnvelope).toBe("Presente");
    expect(prisma.$disconnect).toHaveBeenCalled();
  });

  it("deve retornar status 500 e unhealthy quando a conexão com o banco falhar", async () => {
    (prisma.$connect as jest.Mock).mockRejectedValue(new Error("Database connection refused"));
    (prisma.$disconnect as jest.Mock).mockResolvedValue(undefined);

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.status).toBe("unhealthy");
    expect(data.database.connected).toBe(false);
    expect(data.error).toBe("Database connection refused");
    expect(prisma.$disconnect).toHaveBeenCalled();
  });
});
