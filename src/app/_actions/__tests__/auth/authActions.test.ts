import { registerWithPassword, loginWithPassword, logoutAction, getCurrentUser } from "@/app/_actions/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword, getSessionUser } from "@/lib/auth";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/auth", () => {
  const original = jest.requireActual("@/lib/auth");
  return {
    ...original,
    setSessionCookie: jest.fn().mockResolvedValue(undefined),
    removeSessionCookie: jest.fn().mockResolvedValue(undefined),
    getSessionUser: jest.fn().mockResolvedValue({
      id: "user-123",
      email: "usuario@exemplo.com",
      name: "Usuário Teste",
    }),
  };
});

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

describe("Auth Server Actions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("registerWithPassword", () => {
    it("deve cadastrar um novo usuário com sucesso e retornar success: true", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: "user-1",
        email: "novo@exemplo.com",
        name: "Novo Usuário",
      });

      const result = await registerWithPassword({
        name: "Novo Usuário",
        email: "novo@exemplo.com",
        password: "senhaSegura123",
        confirmPassword: "senhaSegura123",
      });

      expect(result.success).toBe(true);
      expect(prisma.user.create).toHaveBeenCalled();
    });

    it("deve falhar se o e-mail já estiver cadastrado", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: "user-existente",
        email: "existente@exemplo.com",
      });

      const result = await registerWithPassword({
        name: "Outro Nome",
        email: "existente@exemplo.com",
        password: "senhaSegura123",
        confirmPassword: "senhaSegura123",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("já está cadastrado");
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it("deve falhar se as senhas forem divergentes", async () => {
      const result = await registerWithPassword({
        name: "Nome",
        email: "teste@exemplo.com",
        password: "senhaSegura123",
        confirmPassword: "senhaDiferente456",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("senhas não coincidem");
    });
  });

  describe("loginWithPassword", () => {
    it("deve autenticar usuário com e-mail e senha corretos", async () => {
      const plainPassword = "senhaCorreta123";
      const hashedPassword = await hashPassword(plainPassword);

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: "user-123",
        email: "usuario@exemplo.com",
        name: "Usuário Teste",
        password: hashedPassword,
      });

      const result = await loginWithPassword({
        email: "usuario@exemplo.com",
        password: plainPassword,
      });

      expect(result.success).toBe(true);
    });

    it("deve rejeitar login com senha incorreta", async () => {
      const hashedPassword = await hashPassword("senhaCorreta123");

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: "user-123",
        email: "usuario@exemplo.com",
        name: "Usuário Teste",
        password: hashedPassword,
      });

      const result = await loginWithPassword({
        email: "usuario@exemplo.com",
        password: "senhaErrada123",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("E-mail ou senha incorretos.");
    });

    it("deve rejeitar login para e-mail não cadastrado", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await loginWithPassword({
        email: "naoexiste@exemplo.com",
        password: "qualquerSenha123",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("E-mail ou senha incorretos.");
    });
  });

  describe("logoutAction", () => {
    it("deve deslogar sem erros", async () => {
      await expect(logoutAction()).resolves.toBeUndefined();
    });
  });

  describe("getCurrentUser", () => {
    it("retorna id/email/name da sessao ativa (sem exp)", async () => {
      (getSessionUser as jest.Mock).mockResolvedValueOnce({
        id: "user-123",
        email: "usuario@exemplo.com",
        name: "Usuário Teste",
        exp: 9999999999,
      });
      await expect(getCurrentUser()).resolves.toEqual({
        id: "user-123",
        email: "usuario@exemplo.com",
        name: "Usuário Teste",
      });
    });

    it("retorna null sem sessao ativa", async () => {
      (getSessionUser as jest.Mock).mockResolvedValueOnce(null);
      await expect(getCurrentUser()).resolves.toBeNull();
    });
  });
});
