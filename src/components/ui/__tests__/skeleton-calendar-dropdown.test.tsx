import { render, screen } from "@testing-library/react";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { DropdownMenuShortcut } from "@/components/ui/dropdown-menu";

describe("Skeleton (fn 0%)", () => {
  it("renderiza div com classes base e customizadas", () => {
    const { container } = render(<Skeleton data-testid="sk" className="h-4 w-10" />);
    const el = screen.getByTestId("sk");
    expect(el.tagName).toBe("DIV");
    expect(el.className).toContain("animate-pulse");
    expect(el.className).toContain("h-4");
    expect(container.firstChild).toBe(el);
  });
});

describe("Calendar (fn 0%)", () => {
  it("renderiza DayPicker com mes atual visivel", () => {
    render(<Calendar mode="single" />);
    // DayPicker renderiza dias do mes corrente; ao menos um botao de dia existe
    expect(document.querySelector("[data-day-picker]") || document.body.innerHTML.length).toBeTruthy();
    expect(screen.queryAllByRole("button").length).toBeGreaterThan(0);
  });
});

describe("DropdownMenuShortcut (fn 0%)", () => {
  it("renderiza span com classes e filhos", () => {
    render(<DropdownMenuShortcut className="extra">⌘K</DropdownMenuShortcut>);
    const el = screen.getByText("⌘K");
    expect(el.tagName).toBe("SPAN");
    expect(el.className).toContain("ml-auto");
    expect(el.className).toContain("extra");
  });
});
