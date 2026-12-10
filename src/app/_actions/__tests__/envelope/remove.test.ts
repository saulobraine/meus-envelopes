import { remove } from "../../envelope/remove";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// Mock das dependências
jest.mock("@/lib/prisma", () => ({
  prisma: {
    envelope: {
      findFirst: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

jest.mock("@/lib/supabase/server", () => ({
  getAuthenticatedUser: jest.fn(),
}));

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

describe("remove - Envelope", () => {
  const mockUser = { id: "user-123" };
  const envelopeId = "envelope-123";

  const existingEnvelopeMock = {
    id: envelopeId,
    name: "Envelope Teste",
    value: 1000,
    type: "MONETARY",
    userId: mockUser.id,
    isDeletable: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getAuthenticatedUser as jest.Mock).mockResolvedValue({ user: mockUser });
    (prisma.envelope.findFirst as jest.Mock).mockResolvedValue(existingEnvelopeMock);
    (prisma.envelope.delete as jest.Mock).mockResolvedValue(existingEnvelopeMock);
  });

  it("deve remover um envelope com sucesso", async () => {
    await remove(envelopeId);

    expect(prisma.envelope.findFirst).toHaveBeenCalledWith({
      where: {
        id: envelopeId,
        userId: mockUser.id,
        isDeletable: true,
      },
    });

    expect(prisma.envelope.delete).toHaveBeenCalledWith({
      where: { id: envelopeId },
    });

    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/envelopes");
  });

  it("deve lançar erro se o usuário não estiver autenticado", async () => {
    (getAuthenticatedUser as jest.Mock).mockRejectedValue(
      new Error("User not authenticated.")
    );

    await expect(remove(envelopeId)).rejects.toThrow("User not authenticated.");

    expect(prisma.envelope.delete).not.toHaveBeenCalled();
  });

  it("deve lançar erro se o envelope não for encontrado ou não for deletável", async () => {
    (prisma.envelope.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(remove("id-inexistente")).rejects.toThrow(
      "Envelope não encontrado ou não pode ser excluído."
    );

    expect(prisma.envelope.delete).not.toHaveBeenCalled();
  });

  it("deve funcionar com diferentes IDs de envelope", async () => {
    const differentIds = ["envelope-1", "envelope-2", "envelope-abc123"];

    for (const id of differentIds) {
      await remove(id);

      expect(prisma.envelope.delete).toHaveBeenCalledWith({
        where: { id },
      });
    }

    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/envelopes");
  });
});
