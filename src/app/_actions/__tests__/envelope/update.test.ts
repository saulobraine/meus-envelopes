import { update } from "../../envelope/update";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// Mock das dependências
jest.mock("@/lib/prisma", () => ({
  prisma: {
    envelope: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock("@/lib/supabase/server", () => ({
  getAuthenticatedUser: jest.fn(),
}));

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

describe("update - Envelope", () => {
  const mockUser = { id: "user-123" };
  const mockFormData = new FormData();
  const envelopeId = "envelope-123";

  const existingEnvelopeMock = {
    id: envelopeId,
    name: "Envelope Antigo",
    value: 1000,
    type: "MONETARY",
    userId: mockUser.id,
    baseEnvelopeId: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockFormData.set("name", "Envelope Atualizado");
    mockFormData.set("value", "2000");
    mockFormData.set("type", "MONETARY");

    (getAuthenticatedUser as jest.Mock).mockResolvedValue({ user: mockUser });

    (prisma.envelope.findFirst as jest.Mock).mockImplementation((args) => {
      // Se a consulta estiver buscando por nome (verificação de duplicidade), retorna null por padrão
      if (args?.where?.name) {
        return Promise.resolve(null);
      }
      return Promise.resolve(existingEnvelopeMock);
    });

    (prisma.envelope.update as jest.Mock).mockResolvedValue({
      ...existingEnvelopeMock,
      name: "Envelope Atualizado",
      value: 2000,
    });
  });

  it("deve atualizar um envelope com sucesso", async () => {
    const result = await update(envelopeId, mockFormData);

    expect(prisma.envelope.findFirst).toHaveBeenCalledWith({
      where: {
        id: envelopeId,
        OR: [{ userId: mockUser.id }, { isGlobal: true }],
      },
    });

    expect(prisma.envelope.update).toHaveBeenCalledWith({
      where: { id: envelopeId },
      data: {
        name: "Envelope Atualizado",
        value: 2000,
        type: "MONETARY",
      },
    });

    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/envelopes");
    expect(result).toEqual({
      success: true,
      data: expect.objectContaining({ name: "Envelope Atualizado" }),
    });
  });

  it("deve atualizar um envelope com tipo PERCENTAGE e baseEnvelopeId", async () => {
    mockFormData.set("type", "PERCENTAGE");
    mockFormData.set("value", "30");
    mockFormData.set("baseEnvelopeId", "base-env-123");

    await update(envelopeId, mockFormData);

    expect(prisma.envelope.update).toHaveBeenCalledWith({
      where: { id: envelopeId },
      data: {
        name: "Envelope Atualizado",
        value: 30,
        type: "PERCENTAGE",
        baseEnvelopeId: "base-env-123",
      },
    });
  });

  it("deve atualizar envelope com valores decimais", async () => {
    mockFormData.set("value", "1500.50");

    await update(envelopeId, mockFormData);

    expect(prisma.envelope.update).toHaveBeenCalledWith({
      where: { id: envelopeId },
      data: {
        name: "Envelope Atualizado",
        value: 1500.5,
        type: "MONETARY",
      },
    });
  });

  it("deve lançar erro se o nome estiver vazio", async () => {
    mockFormData.set("name", "");

    await expect(update(envelopeId, mockFormData)).rejects.toThrow();

    expect(prisma.envelope.update).not.toHaveBeenCalled();
  });

  it("deve lançar erro se o valor não for um número válido", async () => {
    mockFormData.set("value", "valor-invalido");

    await expect(update(envelopeId, mockFormData)).rejects.toThrow();

    expect(prisma.envelope.update).not.toHaveBeenCalled();
  });

  it("deve lançar erro se o tipo não for válido", async () => {
    mockFormData.set("type", "TIPO_INVALIDO");

    await expect(update(envelopeId, mockFormData)).rejects.toThrow();

    expect(prisma.envelope.update).not.toHaveBeenCalled();
  });

  it("deve lançar erro se o usuário não estiver autenticado", async () => {
    (getAuthenticatedUser as jest.Mock).mockRejectedValue(
      new Error("User not authenticated.")
    );

    await expect(update(envelopeId, mockFormData)).rejects.toThrow(
      "User not authenticated."
    );

    expect(prisma.envelope.update).not.toHaveBeenCalled();
  });

  it("deve lançar erro se o envelope não for encontrado", async () => {
    (prisma.envelope.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(update("id-invalido", mockFormData)).rejects.toThrow(
      "Envelope não encontrado."
    );

    expect(prisma.envelope.update).not.toHaveBeenCalled();
  });

  it("deve lançar erro se já existir outro envelope com o mesmo nome para o usuário", async () => {
    (prisma.envelope.findFirst as jest.Mock)
      .mockResolvedValueOnce(existingEnvelopeMock)
      .mockResolvedValueOnce({ id: "outro-id", name: "Envelope Atualizado" });

    await expect(update(envelopeId, mockFormData)).rejects.toThrow(
      "Já existe um envelope com este nome."
    );

    expect(prisma.envelope.update).not.toHaveBeenCalled();
  });
});
