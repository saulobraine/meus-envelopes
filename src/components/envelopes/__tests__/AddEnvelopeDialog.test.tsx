/**
 * Testes para o componente AddEnvelopeDialog
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AddEnvelopeDialog } from "../AddEnvelopeDialog";

jest.mock("@/app/_actions/envelope", () => ({
  create: jest.fn(),
  get: jest.fn().mockResolvedValue([]),
}));

jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

describe("AddEnvelopeDialog", () => {
  const mockOnSuccess = jest.fn();
  const mockOnOpenChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deve renderizar o modal quando open for true", () => {
    render(
      <AddEnvelopeDialog
        open={true}
        onOpenChange={mockOnOpenChange}
        onSuccess={mockOnSuccess}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Adicionar Envelope" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/crie um novo envelope com valor fixo ou percentual/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/nome do envelope/i)).toBeInTheDocument();
  });

  it("não deve renderizar o conteúdo do modal quando open for false", () => {
    render(
      <AddEnvelopeDialog
        open={false}
        onOpenChange={mockOnOpenChange}
        onSuccess={mockOnSuccess}
      />
    );

    expect(
      screen.queryByRole("heading", { name: "Adicionar Envelope" })
    ).not.toBeInTheDocument();
  });
});
