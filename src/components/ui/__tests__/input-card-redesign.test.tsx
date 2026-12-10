import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Redesign Stitch (Fase 2) — Input + Card. Regressao visual.
 */
describe("Input — redesign Stitch", () => {
  it("usa h-11 rounded-xl px-3.5 (nao h-10 rounded-md px-3)", () => {
    render(<Input placeholder="E-mail" />);
    const input = screen.getByPlaceholderText("E-mail");
    expect(input).toHaveClass("h-11", "rounded-xl", "px-3.5", "w-full");
    expect(input.className).not.toMatch(/\bh-10\b/);
    expect(input.className).not.toMatch(/\brounded-md\b/);
  });

  it("foco visivel do redesign: border-primary + ring-primary/25 sem ring-offset", () => {
    render(<Input placeholder="Senha" type="password" />);
    const input = screen.getByPlaceholderText("Senha");
    expect(input).toHaveClass(
      "focus-visible:border-primary",
      "focus-visible:ring-primary/25",
      "focus-visible:ring-offset-0",
      "focus-visible:outline-hidden"
    );
  });

  it("disabled: cursor-not-allowed + opacity-50", () => {
    render(<Input placeholder="Bloqueado" disabled />);
    const input = screen.getByPlaceholderText("Bloqueado");
    expect(input).toBeDisabled();
    expect(input).toHaveClass("disabled:cursor-not-allowed", "disabled:opacity-50");
  });

  it("label associado por htmlFor foca e rotula o input do redesign", () => {
    render(
      <div>
        <Label htmlFor="email-redesign">E-mail</Label>
        <Input id="email-redesign" placeholder="voce@exemplo.com" />
      </div>
    );
    const input = screen.getByLabelText("E-mail");
    expect(input).toHaveClass("h-11", "rounded-xl");
    // jsdom nao move o foco para o controle ao clicar na <label>;
    // a associacao htmlFor<->id e o que getByLabelText comprova aqui.
    expect(screen.getByText("E-mail")).toHaveAttribute("for", "email-redesign");
    input.focus();
    expect(input).toHaveFocus();
  });
});

describe("Card — redesign Stitch", () => {
  it("usa rounded-2xl + borda + sombra suave em duas camadas", () => {
    render(<Card data-testid="card">conteudo</Card>);
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("rounded-2xl", "border", "bg-card", "text-card-foreground");
    expect(card.className).toContain(
      "shadow-[0_1px_3px_rgba(15,23,42,0.04),0_4px_12px_rgba(15,23,42,0.03)]"
    );
    expect(card.className).not.toMatch(/\brounded-lg\b/);
    expect(card.className).not.toMatch(/\bshadow-lg\b/);
  });

  it("subcomponentes renderizam com estrutura acessivel", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Saldo total</CardTitle>
          <CardDescription>Resumo do mês</CardDescription>
        </CardHeader>
        <CardContent>corpo</CardContent>
        <CardFooter>rodape</CardFooter>
      </Card>
    );
    expect(screen.getByRole("heading", { name: /saldo total/i })).toBeInTheDocument();
    expect(screen.getByText("Resumo do mês")).toBeInTheDocument();
    expect(screen.getByText("corpo")).toBeInTheDocument();
    expect(screen.getByText("rodape")).toBeInTheDocument();
  });

  it("aceita className customizada mantendo tokens do redesign", () => {
    render(
      <Card data-testid="card2" className="w-full max-w-[440px]">
        x
      </Card>
    );
    const card = screen.getByTestId("card2");
    expect(card).toHaveClass("rounded-2xl", "w-full", "max-w-[440px]");
  });
});
