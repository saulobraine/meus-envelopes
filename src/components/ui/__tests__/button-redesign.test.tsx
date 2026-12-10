import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Redesign Stitch (Fase 2) — Button
 * Implementacao chegou antes dos testes: estes sao testes de regressao
 * que travam os tokens visuais (rounded-xl, h-11/h-12, font-semibold).
 */
describe("Button — redesign Stitch", () => {
  it("base usa rounded-xl e font-semibold (nao rounded-md/font-medium)", () => {
    render(<Button>Salvar</Button>);
    const btn = screen.getByRole("button", { name: /salvar/i });
    expect(btn).toHaveClass("rounded-xl");
    expect(btn).toHaveClass("font-semibold");
    expect(btn.className).not.toMatch(/\brounded-md\b/);
    expect(btn.className).not.toMatch(/\bfont-medium\b(?!.*font-semibold)/);
  });

  it("size default = h-11 px-5 py-2", () => {
    render(<Button>Salvar</Button>);
    expect(screen.getByRole("button")).toHaveClass("h-11", "px-5", "py-2");
    expect(buttonVariants({ size: "default" })).toContain("h-11");
  });

  it("size lg = h-12 rounded-xl px-8", () => {
    render(<Button size="lg">Salvar</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toHaveClass("h-12", "rounded-xl", "px-8");
    expect(buttonVariants({ size: "lg" })).toContain("h-12");
  });

  it("size sm = h-9 rounded-lg px-3", () => {
    render(<Button size="sm">Salvar</Button>);
    expect(screen.getByRole("button")).toHaveClass("h-9", "rounded-lg", "px-3");
  });

  it("size icon = h-10 w-10", () => {
    render(
      <Button size="icon" aria-label="adicionar">
        +
      </Button>
    );
    expect(screen.getByRole("button", { name: /adicionar/i })).toHaveClass(
      "h-10",
      "w-10"
    );
  });

  it("todas as variantes mantem rounded-xl base", () => {
    const variants = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;
    for (const variant of variants) {
      const { unmount } = render(<Button variant={variant}>X</Button>);
      expect(screen.getByRole("button")).toHaveClass("rounded-xl");
      unmount();
    }
  });

  it("disabled aplica opacity/pointer-events e bloqueia clique", () => {
    const onClick = jest.fn();
    render(
      <Button disabled onClick={onClick}>
        Carregando
      </Button>
    );
    const btn = screen.getByRole("button", { name: /carregando/i });
    expect(btn).toBeDisabled();
    expect(btn).toHaveClass("disabled:opacity-50", "disabled:pointer-events-none");
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("estado loading padrao do redesign: disabled + texto trocado nao dispara submit", () => {
    const onSubmit = jest.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" disabled>
          Salvando...
        </Button>
      </form>
    );
    fireEvent.click(screen.getByRole("button", { name: /salvando/i }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("asChild preserva classes do redesign no filho", () => {
    render(
      <Button asChild variant="outline" size="lg">
        <a href="/dashboard">Ir ao painel</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: /ir ao painel/i });
    expect(link).toHaveClass("h-12", "rounded-xl", "border");
  });
});
