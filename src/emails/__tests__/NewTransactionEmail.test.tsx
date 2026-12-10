import * as React from "react";
import { render, screen } from "@testing-library/react";
import NewTransactionEmail from "@/emails/NewTransactionEmail";

describe("NewTransactionEmail", () => {
  it("renderiza entrada (INCOME) com valor formatado, descricao e envelope", () => {
    render(
      <NewTransactionEmail
        userName="Maria"
        amount={150050}
        type="INCOME"
        description="Salário mensal"
        envelopeName="Receitas"
      />
    );
    expect(screen.getByText(/Olá Maria/)).toBeTruthy();
    expect(screen.getByText(/entrada foi registrada/)).toBeTruthy();
    expect(screen.getByText(/Salário mensal/)).toBeTruthy();
    expect(screen.getByText(/Receitas/)).toBeTruthy();
    expect(document.body.textContent).toContain("R$");
  });

  it("renderiza saida (EXPENSE) sem descricao/envelope opcionais", () => {
    render(<NewTransactionEmail userName="João" amount={5000} type="EXPENSE" />);
    expect(screen.getByText(/Olá João/)).toBeTruthy();
    expect(screen.getByText(/saída foi registrada/)).toBeTruthy();
    expect(screen.queryByText(/Descrição:/)).toBeNull();
    expect(screen.queryByText(/Envelope:/)).toBeNull();
  });
});
