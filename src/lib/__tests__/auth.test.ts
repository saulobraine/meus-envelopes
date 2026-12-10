import { hashPassword, verifyPassword, createSessionToken, verifySessionToken } from "@/lib/auth";

describe("Auth Utilities (scrypt & JWT)", () => {
  describe("Password Hashing", () => {
    it("deve gerar hash e verificar a senha com sucesso", async () => {
      const password = "minhaSenhaSuperSegura123";
      const hash = await hashPassword(password);

      expect(hash).toContain(":");
      expect(typeof hash).toBe("string");

      const isValid = await verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });

    it("deve rejeitar senha incorreta", async () => {
      const password = "senhaCorreta123";
      const hash = await hashPassword(password);

      const isValid = await verifyPassword("senhaErrada456", hash);
      expect(isValid).toBe(false);
    });
  });

  describe("Session JWT", () => {
    it("deve criar e decodificar token de sessão válido", () => {
      const user = {
        id: "user-123",
        email: "saulo@exemplo.com",
        name: "Saulo Braine",
      };

      const token = createSessionToken(user);
      expect(typeof token).toBe("string");
      expect(token.split(".").length).toBe(3);

      const payload = verifySessionToken(token);
      expect(payload).not.toBeNull();
      expect(payload?.id).toBe(user.id);
      expect(payload?.email).toBe(user.email);
      expect(payload?.name).toBe(user.name);
    });

    it("deve retornar null para token adulterado", () => {
      const token = createSessionToken({ id: "1", email: "a@b.com" });
      const tamperedToken = token.slice(0, -5) + "abcde";

      const payload = verifySessionToken(tamperedToken);
      expect(payload).toBeNull();
    });
  });
});
