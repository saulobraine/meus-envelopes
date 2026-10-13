import { formatCurrency, parseCurrency } from "@/lib/currency";

describe("src/lib/currency - Regras de Negócio e Centavos", () => {
  describe("formatCurrency", () => {
    it("deve formatar valores positivos em centavos para moeda BRL", () => {
      // 100 centavos = R$ 1,00
      const formatted = formatCurrency(100);
      expect(formatted).toMatch(/R\$\s*1,00/);
    });

    it("deve formatar valores grandes em centavos corretamente", () => {
      // 15050 centavos = R$ 150,50
      const formatted = formatCurrency(15050);
      expect(formatted).toMatch(/R\$\s*150,50/);
    });

    it("deve formatar zero centavos como R$ 0,00", () => {
      const formatted = formatCurrency(0);
      expect(formatted).toMatch(/R\$\s*0,00/);
    });

    it("deve tratar valores nulos, undefined ou NaN retornando R$ 0,00", () => {
      expect(formatCurrency(NaN)).toMatch(/R\$\s*0,00/);
      // @ts-expect-error teste com valor null
      expect(formatCurrency(null)).toMatch(/R\$\s*0,00/);
      // @ts-expect-error teste com valor undefined
      expect(formatCurrency(undefined)).toMatch(/R\$\s*0,00/);
    });

    it("deve formatar valores negativos em centavos corretamente", () => {
      const formatted = formatCurrency(-5025);
      expect(formatted).toMatch(/-R\$\s*50,25/);
    });
  });

  describe("parseCurrency", () => {
    it("deve converter string vazia ou inválida para 0", () => {
      expect(parseCurrency("")).toBe(0);
      expect(parseCurrency("abc")).toBe(0);
    });

    it("deve fazer parse de formato padrão brasileiro (vírgula decimal)", () => {
      expect(parseCurrency("150,50")).toBe(151);
      expect(parseCurrency("100,00")).toBe(100);
      expect(parseCurrency("1.250,50")).toBe(1251);
    });

    it("deve fazer parse de número sem vírgula", () => {
      expect(parseCurrency("500")).toBe(500);
      expect(parseCurrency("1500.50")).toBe(1501);
    });
  });
});
