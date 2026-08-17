import { loginSchema, signUpSchema, forgotPasswordSchema } from "../auth";

describe("Auth Validation Schemas", () => {
  describe("loginSchema", () => {
    it("deve validar credenciais corretas", () => {
      const result = loginSchema.safeParse({
        email: "usuario@exemplo.com",
        password: "password123",
      });

      expect(result.success).toBe(true);
    });

    it("deve falhar com e-mail inválido", () => {
      const result = loginSchema.safeParse({
        email: "email-invalido",
        password: "password123",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Insira um e-mail válido");
      }
    });

    it("deve falhar com senha menor que 6 caracteres", () => {
      const result = loginSchema.safeParse({
        email: "usuario@exemplo.com",
        password: "123",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("A senha deve ter no mínimo 6 caracteres");
      }
    });
  });

  describe("signUpSchema", () => {
    it("deve validar dados completos e corretos de cadastro", () => {
      const result = signUpSchema.safeParse({
        name: "Saulo Braine",
        email: "saulo@exemplo.com",
        password: "senhaSegura123",
        confirmPassword: "senhaSegura123",
      });

      expect(result.success).toBe(true);
    });

    it("deve falhar se as senhas não coincidirem", () => {
      const result = signUpSchema.safeParse({
        name: "Saulo Braine",
        email: "saulo@exemplo.com",
        password: "senhaSegura123",
        confirmPassword: "outraSenhaDiferente",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("As senhas não coincidem");
        expect(result.error.issues[0].path).toContain("confirmPassword");
      }
    });

    it("deve falhar com nome muito curto", () => {
      const result = signUpSchema.safeParse({
        name: "A",
        email: "saulo@exemplo.com",
        password: "senhaSegura123",
        confirmPassword: "senhaSegura123",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("O nome deve ter no mínimo 2 caracteres");
      }
    });
  });

  describe("forgotPasswordSchema", () => {
    it("deve validar e-mail correto para recuperação", () => {
      const result = forgotPasswordSchema.safeParse({
        email: "recuperar@exemplo.com",
      });

      expect(result.success).toBe(true);
    });

    it("deve falhar com e-mail vazio ou inválido", () => {
      const result = forgotPasswordSchema.safeParse({
        email: "invalido",
      });

      expect(result.success).toBe(false);
    });
  });
});
