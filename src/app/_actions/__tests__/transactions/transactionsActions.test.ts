jest.mock("@/lib/prisma", () => ({
  prisma: {
    transaction: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
    envelope: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

jest.mock("@/lib/supabase/server", () => ({
  getAuthenticatedUser: jest.fn(),
}));

jest.mock("@/lib/envelope", () => ({
  getOrCreateDefaultEnvelope: jest.fn(),
}));

jest.mock("@/app/_actions/email/sendNewTransactionEmail", () => ({
  sendNewTransactionEmail: jest.fn(),
}));

import { create } from "@/app/_actions/transactions/create";
import { get } from "@/app/_actions/transactions/get";
import { update } from "@/app/_actions/transactions/update";
import { remove } from "@/app/_actions/transactions/remove";
import { removeAllTransactions } from "@/app/_actions/transactions/removeAll";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { getOrCreateDefaultEnvelope } from "@/lib/envelope";
import { revalidatePath } from "next/cache";
import { sendNewTransactionEmail } from "@/app/_actions/email/sendNewTransactionEmail";

describe("Server Actions - Transactions (create, get, update, remove, removeAll)", () => {
  const mockUser = {
    id: "user-test-uuid",
    email: "usuario@teste.com",
    user_metadata: { full_name: "Usuario Teste" },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getAuthenticatedUser as jest.Mock).mockResolvedValue({ user: mockUser });
    (getOrCreateDefaultEnvelope as jest.Mock).mockResolvedValue("default-env-id");
  });

  describe("create", () => {
    it("deve criar uma transação de despesa vinculada a um envelope", async () => {
      const formData = new FormData();
      formData.set("amount", "150,50");
      formData.set("type", "EXPENSE");
      formData.set("description", "Mercado Semanal");
      formData.set("date", "2026-05-10T12:00:00Z");
      formData.set("envelopeId", "env-mercado-123");

      const createdTx = {
        id: "tx-1",
        amount: 151,
        type: "EXPENSE",
        date: new Date("2026-05-10T12:00:00Z"),
        description: "Mercado Semanal",
        envelopeId: "env-mercado-123",
        userId: mockUser.id,
        envelope: { name: "Alimentação" },
      };

      (prisma.transaction.create as jest.Mock).mockResolvedValue(createdTx);

      const result = await create(formData);

      expect(prisma.transaction.create).toHaveBeenCalledWith({
        data: {
          amount: 151,
          type: "EXPENSE",
          date: expect.any(Date),
          description: "Mercado Semanal",
          envelopeId: "env-mercado-123",
          userId: mockUser.id,
        },
        include: { envelope: true },
      });
      expect(sendNewTransactionEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: mockUser.email,
          amount: 151,
          type: "EXPENSE",
        })
      );
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
      expect(result).toEqual(createdTx);
    });

    it("deve utilizar getOrCreateDefaultEnvelope quando envelopeId for vazio ou inválido", async () => {
      const formData = new FormData();
      formData.set("amount", "2000");
      formData.set("type", "INCOME");
      formData.set("description", "Salário");
      formData.set("date", "2026-05-01T00:00:00Z");
      formData.set("envelopeId", "");

      (prisma.transaction.create as jest.Mock).mockResolvedValue({
        id: "tx-2",
        amount: 2000,
        type: "INCOME",
        envelopeId: "default-env-id",
      });

      await create(formData);

      expect(getOrCreateDefaultEnvelope).toHaveBeenCalled();
      expect(prisma.transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            envelopeId: "default-env-id",
          }),
        })
      );
    });
  });

  describe("get", () => {
    it("deve recuperar transações do usuário e corrigir referências para envelopes inválidos", async () => {
      (prisma.envelope.findMany as jest.Mock).mockResolvedValue([
        { id: "valid-env-1" },
        { id: "valid-env-2" },
      ]);
      (prisma.transaction.findMany as jest.Mock)
        .mockResolvedValueOnce([{ id: "orphan-tx" }]) // invalidTransactions
        .mockResolvedValueOnce([
          { id: "tx-valid", amount: 500, envelopeId: "valid-env-1" },
        ]); // transactions

      const transactions = await get();

      expect(prisma.transaction.updateMany).toHaveBeenCalledWith({
        where: { id: { in: ["orphan-tx"] } },
        data: { envelopeId: "default-env-id" },
      });
      expect(transactions).toHaveLength(1);
      expect(transactions[0].id).toBe("tx-valid");
    });
  });

  describe("update", () => {
    it("deve atualizar uma transação existente garantindo escopo do usuário", async () => {
      const formData = new FormData();
      formData.set("amount", "300");
      formData.set("type", "EXPENSE");
      formData.set("description", "Farmácia");
      formData.set("date", "2026-06-01T10:00:00Z");
      formData.set("envelopeId", "env-saude");

      await update("tx-edit-id", formData);

      expect(prisma.transaction.update).toHaveBeenCalledWith({
        where: { id: "tx-edit-id", userId: { in: [mockUser.id] } },
        data: {
          amount: 300,
          type: "EXPENSE",
          description: "Farmácia",
          date: expect.any(Date),
          envelopeId: "env-saude",
        },
      });
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    });
  });

  describe("remove", () => {
    it("deve excluir transação com validação de posse do usuário e revalidar rota", async () => {
      await remove("tx-delete-123");

      expect(prisma.transaction.delete).toHaveBeenCalledWith({
        where: { id: "tx-delete-123", userId: { in: [mockUser.id] } },
      });
      expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    });
  });

  describe("removeAllTransactions", () => {
    it("deve excluir todas as transações pertencentes ao usuário autenticado", async () => {
      (prisma.transaction.deleteMany as jest.Mock).mockResolvedValue({
        count: 15,
      });

      const response = await removeAllTransactions();

      expect(prisma.transaction.deleteMany).toHaveBeenCalledWith({
        where: { userId: mockUser.id },
      });
      expect(response.success).toBe(true);
      expect(response.deletedCount).toBe(15);
      expect(response.message).toContain("15 transações");
    });

    it("deve lançar erro se usuário não estiver autenticado", async () => {
      (getAuthenticatedUser as jest.Mock).mockResolvedValue({ user: null });

      await expect(removeAllTransactions()).rejects.toThrow(
        "Erro ao deletar transações: Não autorizado"
      );
    });
  });
});
