jest.mock("@react-email/render", () => ({
  render: jest.fn().mockResolvedValue("<p>Email HTML Mock</p>"),
}));

jest.mock("@/emails/NewTransactionEmail", () => ({
  __esModule: true,
  default: jest.fn().mockReturnValue(null),
}));

jest.mock("@/emails/WelcomeEmail", () => ({
  __esModule: true,
  default: jest.fn().mockReturnValue(null),
}));

jest.mock("@/lib/email", () => ({
  transporter: {
    sendMail: jest.fn().mockResolvedValue({ messageId: "email-123" }),
  },
}));

import { sendNewTransactionEmail } from "@/app/_actions/email/sendNewTransactionEmail";
import { sendWelcomeEmail } from "@/app/_actions/email/sendWelcomeEmail";
import { transporter } from "@/lib/email";

describe("Server Actions - Email Notifications", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.SMTP_FROM_NAME = "Meus Envelopes";
    process.env.SMTP_FROM_EMAIL = "contato@meusenvelopes.com.br";
  });

  describe("sendNewTransactionEmail", () => {
    it("deve disparar e-mail de nova transação com os parâmetros corretos", async () => {
      await sendNewTransactionEmail({
        to: "usuario@teste.com",
        userName: "João da Silva",
        amount: 5000,
        type: "EXPENSE",
        description: "Assinatura Netflix",
        envelopeName: "Lazer",
      });

      expect(transporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "usuario@teste.com",
          subject: "New Financial Transaction Recorded",
          html: "<p>Email HTML Mock</p>",
        })
      );
    });

    it("deve ignorar envio se amount for inválido/NaN", async () => {
      await sendNewTransactionEmail({
        to: "usuario@teste.com",
        userName: "João",
        amount: NaN,
        type: "INCOME",
      });

      expect(transporter.sendMail).not.toHaveBeenCalled();
    });
  });

  describe("sendWelcomeEmail", () => {
    it("deve disparar e-mail de boas-vindas com título formatado", async () => {
      await sendWelcomeEmail({
        to: "novo@teste.com",
        userName: "Maria Souza",
      });

      expect(transporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "novo@teste.com",
          subject: "Bem-vindo(a) ao Meus Envelopes!",
          html: "<p>Email HTML Mock</p>",
        })
      );
    });
  });
});
