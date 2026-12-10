/**
 * Testes para o componente EditEnvelopeDialog
 */

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { EditEnvelopeDialog } from "../EditEnvelopeDialog";
import { update } from "@/app/_actions/envelope/update";

jest.mock("@/app/_actions/envelope/update", () => ({
  update: jest.fn(),
}));

const mockToast = jest.fn();
jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: mockToast,
  }),
}));

describe("EditEnvelopeDialog", () => {
  const mockOnSuccess = jest.fn();
  const mockOnOpenChange = jest.fn();
  const mockUpdate = update as jest.Mock;

  const sampleEnvelope = {
    id: "env-1",
    name: "Alimentação",
    value: 450,
    type: "MONETARY" as const,
    userId: "user-1",
    isDeletable: true,
    isGlobal: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const sampleEnvelopesList = [
    sampleEnvelope,
    {
      id: "env-2",
      name: "Salário",
      value: 5000,
      type: "MONETARY" as const,
      userId: "user-1",
      isDeletable: true,
      isGlobal: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdate.mockResolvedValue({ success: true });
  });

  it("deve renderizar o diálogo quando open for true com os dados do envelope", () => {
    render(
      <EditEnvelopeDialog
        envelope={sampleEnvelope}
        open={true}
        onOpenChange={mockOnOpenChange}
        onSuccess={mockOnSuccess}
        envelopes={sampleEnvelopesList}
      />
    );

    expect(screen.getByText("Editar Envelope")).toBeInTheDocument();
    const nameInput = screen.getByLabelText(/nome do envelope/i) as HTMLInputElement;
    expect(nameInput.value).toBe("Alimentação");

    const valueInput = screen.getByLabelText(/valor/i) as HTMLInputElement;
    expect(valueInput.value).toMatch(/R\$\s*4,50/);
  });

  it("não deve renderizar conteúdo quando open for false", () => {
    render(
      <EditEnvelopeDialog
        envelope={sampleEnvelope}
        open={false}
        onOpenChange={mockOnOpenChange}
        onSuccess={mockOnSuccess}
        envelopes={sampleEnvelopesList}
      />
    );

    expect(screen.queryByText("Editar Envelope")).not.toBeInTheDocument();
  });

  it("deve submeter formulário chamando update com os dados corretos", async () => {
    render(
      <EditEnvelopeDialog
        envelope={sampleEnvelope}
        open={true}
        onOpenChange={mockOnOpenChange}
        onSuccess={mockOnSuccess}
        envelopes={sampleEnvelopesList}
      />
    );

    const nameInput = screen.getByLabelText(/nome do envelope/i);
    fireEvent.change(nameInput, { target: { value: "Supermercado Mensal" } });

    const submitButton = screen.getByRole("button", { name: /salvar alterações/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith("env-1", expect.any(FormData));
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Envelope atualizado",
        })
      );
      expect(mockOnOpenChange).toHaveBeenCalledWith(false);
      expect(mockOnSuccess).toHaveBeenCalled();
    });
  });

  it("deve manter o campo de tipo desabilitado na edição", () => {
    render(
      <EditEnvelopeDialog
        envelope={sampleEnvelope}
        open={true}
        onOpenChange={mockOnOpenChange}
        onSuccess={mockOnSuccess}
        envelopes={sampleEnvelopesList}
      />
    );

    const typeTrigger = screen.getByRole("combobox");
    expect(typeTrigger).toBeDisabled();
    expect(typeTrigger).toHaveTextContent(/valor fixo/i);
  });
});
