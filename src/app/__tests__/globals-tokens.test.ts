import { readFileSync } from "fs";
import { join } from "path";

/**
 * Redesign Stitch (Fase 2) — tokens do globals.css.
 * Canvas slate-50 (#F8FAFC), borda slate-200 (#E2E8F0), raio 0.75rem.
 * Teste de leitura do arquivo fonte: trava os valores HSL exatos.
 */
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf-8");

function rootVar(name: string): string {
  const block = css.match(/:root\s*\{([\s\S]*?)\n  \}/)?.[1] ?? "";
  const m = block.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!m) throw new Error(`token --${name} nao encontrado em :root`);
  return m[1].trim();
}

describe("globals.css — tokens do redesign Stitch", () => {
  it("fundo (canvas slate-50 #F8FAFC = 210 40% 98%)", () => {
    expect(rootVar("background")).toBe("210 40% 98%");
  });

  it("borda slate-200 (#E2E8F0 = 214.3 31.8% 91.4%) e input alinhado", () => {
    expect(rootVar("border")).toBe("214.3 31.8% 91.4%");
    expect(rootVar("input")).toBe("214.3 31.8% 91.4%");
  });

  it("raio base 0.75rem (era 0.65rem)", () => {
    expect(rootVar("radius")).toBe("0.75rem");
  });

  it("primario roxo mantido (271 81% 56% = #9333EA) e ring igual", () => {
    expect(rootVar("primary")).toBe("271 81% 56%");
    expect(rootVar("ring")).toBe("271 81% 56%");
  });

  it("accent/muted-foreground do redesign aplicados no light", () => {
    expect(rootVar("accent")).toBe("216 33% 97%");
    expect(rootVar("muted-foreground")).toBe("215 16% 47%");
  });

  it("dark mode preservado: fundo escuro distinto do canvas light", () => {
    const dark = css.match(/\.dark\s*\{([\s\S]*?)\n  \}/)?.[1] ?? "";
    expect(dark).toContain("--background: 222.2 84% 4.9%");
    expect(dark).not.toContain("--background: 210 40% 98%");
  });

  it("nao regride para valores pre-redesign", () => {
    expect(rootVar("background")).not.toBe("0 0% 100%");
    expect(rootVar("border")).not.toBe("270 6% 90%");
    expect(rootVar("radius")).not.toBe("0.65rem");
  });
});
