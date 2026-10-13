jest.mock("@/lib/prisma", () => ({
  prisma: {
    envelope: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  },
}));

import { getOrCreateDefaultEnvelope } from "@/lib/envelope";
import { prisma } from "@/lib/prisma";

describe("src/lib/envelope - Regra de Negócio de Envelope Padrão", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deve retornar o ID do envelope padrão se ele já existir", async () => {
    (prisma.envelope.findFirst as jest.Mock).mockResolvedValue({
      id: "env-default-123",
      name: "Remuneração",
      isGlobal: true,
    });

    const envelopeId = await getOrCreateDefaultEnvelope();

    expect(envelopeId).toBe("env-default-123");
    expect(prisma.envelope.findFirst).toHaveBeenCalledWith({
      where: {
        name: "Remuneração",
        isGlobal: true,
      },
    });
    expect(prisma.envelope.create).not.toHaveBeenCalled();
  });

  it("deve criar o envelope padrão 'Remuneração' com MONETARY e isGlobal se não existir", async () => {
    (prisma.envelope.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.envelope.create as jest.Mock).mockResolvedValue({
      id: "env-new-default-456",
      name: "Remuneração",
      value: 0,
      type: "MONETARY",
      isDeletable: false,
      isGlobal: true,
    });

    const envelopeId = await getOrCreateDefaultEnvelope();

    expect(envelopeId).toBe("env-new-default-456");
    expect(prisma.envelope.create).toHaveBeenCalledWith({
      data: {
        name: "Remuneração",
        value: 0,
        type: "MONETARY",
        isDeletable: false,
        isGlobal: true,
      },
    });
  });
});
