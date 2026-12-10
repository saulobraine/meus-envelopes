import React from "react";
import { render, screen } from "@testing-library/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Redesign Stitch (Fase 2) — Dialog: sm:rounded-2xl + sombra dedicada,
 * titulo acessivel via Radix (aria-labelledby automatico).
 */
describe("Dialog — redesign Stitch", () => {
  it("content usa sm:rounded-2xl e sombra do redesign", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova transação</DialogTitle>
            <DialogDescription>Preencha os dados</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("sm:rounded-2xl");
    expect(dialog.className).toContain("shadow-[0_12px_32px_rgba(15,23,42,0.08)]");
    expect(dialog.className).not.toContain("sm:rounded-lg");
    expect(dialog).toHaveClass("border", "bg-background", "p-6");
  });

  it("titulo acessivel: dialog referencia o DialogTitle por aria-labelledby", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir envelope</DialogTitle>
            <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
          </DialogHeader>
          <p>Corpo do diálogo</p>
        </DialogContent>
      </Dialog>
    );
    const dialog = screen.getByRole("dialog", { name: /excluir envelope/i });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Esta ação não pode ser desfeita.")).toBeInTheDocument();
    expect(screen.getByText("Corpo do diálogo")).toBeInTheDocument();
  });

  it("botao Close acessivel (sr-only) presente no redesign", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Fechar teste</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    expect(screen.getByRole("button", { name: /close/i })).toBeInTheDocument();
  });
});
