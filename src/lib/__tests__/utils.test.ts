import {
  cn,
  parseBrazilianDate,
  formatChartValue,
  formatYAxisValue,
  ColorUtility,
} from "@/lib/utils";

describe("src/lib/utils - Utilitários de Formatação, Datas e Estilização", () => {
  describe("cn (tailwind merge + clsx)", () => {
    it("deve concatenar classes condicionais e resolver conflitos de Tailwind", () => {
      expect(cn("px-2 py-1", "bg-red-500", false && "hidden")).toBe(
        "px-2 py-1 bg-red-500"
      );
      expect(cn("p-4", "p-2")).toBe("p-2");
    });
  });

  describe("parseBrazilianDate", () => {
    it("deve parsear formato d/m/Y corretamente", () => {
      const date = parseBrazilianDate("15/05/2025");
      expect(date.getFullYear()).toBe(2025);
      expect(date.getMonth()).toBe(4); // 0-indexed: maio = 4
      expect(date.getDate()).toBe(15);
    });

    it("deve parsear formato d-m-Y corretamente", () => {
      const date = parseBrazilianDate("20-10-2024");
      expect(date.getFullYear()).toBe(2024);
      expect(date.getMonth()).toBe(9); // outubro = 9
      expect(date.getDate()).toBe(20);
    });

    it("deve parsear formato d.m.Y corretamente", () => {
      const date = parseBrazilianDate("01.01.2023");
      expect(date.getFullYear()).toBe(2023);
      expect(date.getMonth()).toBe(0);
      expect(date.getDate()).toBe(1);
    });

    it("deve parsear formato Y-m-d (ISO)", () => {
      const date = parseBrazilianDate("2025-12-31");
      expect(date.getFullYear()).toBe(2025);
      expect(date.getMonth()).toBe(11);
      expect(date.getDate()).toBe(31);
    });

    it("deve parsear formato com ano de 2 dígitos d/m/yy para o século 21", () => {
      const date = parseBrazilianDate("10/08/26");
      expect(date.getFullYear()).toBe(2026);
      expect(date.getMonth()).toBe(7);
      expect(date.getDate()).toBe(10);
    });

    it("deve rejeitar data com overflow ou dia inválido (ex: 31/02)", () => {
      expect(() => parseBrazilianDate("31/02/2025")).toThrow();
    });

    it("deve lançar erro em caso de string vazia ou formato ilegível", () => {
      expect(() => parseBrazilianDate("")).toThrow("Data vazia");
      expect(() => parseBrazilianDate("invalido")).toThrow(
        /Formato de data não reconhecido/
      );
    });
  });

  describe("formatChartValue & formatYAxisValue", () => {
    it("deve formatar valor completo para gráfico", () => {
      const val = formatChartValue(1500.5);
      expect(val).toMatch(/R\$\s*1\.500,50/);
    });

    it("deve abreviar valores em milhares e milhões no YAxis", () => {
      expect(formatYAxisValue(5000)).toBe("R$ 5K");
      expect(formatYAxisValue(2500000)).toBe("R$ 2.5M");
      expect(formatYAxisValue(500)).toMatch(/R\$\s*500/);
    });
  });

  describe("ColorUtility", () => {
    it("deve retornar classes de cor corretas para receitas (mais = positivo/verde)", () => {
      expect(ColorUtility.getValueColorClass(100, false)).toContain("green");
      expect(ColorUtility.getValueColorClass(-50, false)).toContain("red");
      expect(ColorUtility.getValueColorClass(0, false)).toBe("text-muted-foreground");
    });

    it("deve inverter a lógica de cor para despesas (mais = negativo/vermelho)", () => {
      expect(ColorUtility.getValueColorClass(100, true)).toContain("red");
      expect(ColorUtility.getValueColorClass(-50, true)).toContain("green");
    });

    it("deve retornar classes de cor de tendência", () => {
      expect(ColorUtility.getTrendColorClass(true, false)).toBe("text-green-500");
      expect(ColorUtility.getTrendColorClass(false, false)).toBe("text-red-500");
      expect(ColorUtility.getTrendColorClass(true, true)).toBe("text-red-500");
      expect(ColorUtility.getTrendColorClass(false, true)).toBe("text-green-500");
    });

    it("deve retornar classes de background color", () => {
      expect(ColorUtility.getBackgroundColorClass(0)).toBe("bg-muted");
      expect(ColorUtility.getBackgroundColorClass(100, false)).toContain("green");
      expect(ColorUtility.getBackgroundColorClass(100, true)).toContain("red");
    });
  });
});
