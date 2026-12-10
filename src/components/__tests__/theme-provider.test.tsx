import { act, fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "@/components/theme-provider";

function Probe() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      <button onClick={() => setTheme("dark")}>to-dark</button>
      <button onClick={() => setTheme("light")}>to-light</button>
      <button onClick={() => setTheme("system")}>to-system</button>
    </div>
  );
}

type Listener = (e?: unknown) => void;

// O setup global define window.matchMedia sem configurable:true;
// mutamos a implementacao do mock existente.
const matchMediaMock = window.matchMedia as jest.Mock;

function installMatchMedia(prefersDark: boolean) {
  const listeners = new Set<Listener>();
  const state = { prefersDark };
  const mql = {
    get matches() {
      return state.prefersDark;
    },
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: jest.fn((_e: string, cb: Listener) => listeners.add(cb)),
    removeEventListener: jest.fn((_e: string, cb: Listener) => listeners.delete(cb)),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  };
  matchMediaMock.mockImplementation(() => mql);
  return { mql, listeners, state };
}

describe("ThemeProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  afterEach(() => {
    jest.clearAllMocks();
    matchMediaMock.mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
  });

  it("setTheme persiste em localStorage e aplica classe dark (fn#0 setTheme)", () => {
    installMatchMedia(false);
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId("theme")).toHaveTextContent("light");
    expect(screen.getByTestId("resolved")).toHaveTextContent("light");

    fireEvent.click(screen.getByText("to-dark"));
    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
    expect(localStorage.getItem("vite-ui-theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("restaura tema salvo do localStorage no mount (fn#1 ThemeProvider)", () => {
    installMatchMedia(false);
    localStorage.setItem("vite-ui-theme", "dark");
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
  });

  it("theme=system resolve via matchMedia e reage a mudanca do sistema", () => {
    const { listeners, state } = installMatchMedia(true);
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    );
    fireEvent.click(screen.getByText("to-system"));
    expect(screen.getByTestId("theme")).toHaveTextContent("system");
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
    expect(localStorage.getItem("vite-ui-theme")).toBe("system");

    state.prefersDark = false;
    act(() => {
      listeners.forEach((cb) => cb({} as unknown));
    });
    expect(screen.getByTestId("resolved")).toHaveTextContent("light");
  });

  it("usa storageKey customizado", () => {
    installMatchMedia(false);
    render(
      <ThemeProvider defaultTheme="light" storageKey="meus-theme">
        <Probe />
      </ThemeProvider>
    );
    fireEvent.click(screen.getByText("to-dark"));
    expect(localStorage.getItem("meus-theme")).toBe("dark");
  });
});
