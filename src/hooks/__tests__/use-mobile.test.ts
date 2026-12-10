import { act, renderHook } from "@testing-library/react";
import { useIsMobile } from "@/hooks/use-mobile";

type Listener = () => void;

// O setup global define window.matchMedia sem configurable:true;
// por isso mutamos a implementacao do mock existente em vez de redefine-lo.
const matchMediaMock = window.matchMedia as jest.Mock;

function installMatchMedia() {
  const listeners = new Set<Listener>();
  const mql = {
    matches: false,
    media: "(max-width: 767px)",
    onchange: null,
    addEventListener: jest.fn((_e: string, cb: Listener) => listeners.add(cb)),
    removeEventListener: jest.fn((_e: string, cb: Listener) =>
      listeners.delete(cb)
    ),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  };
  matchMediaMock.mockImplementation(() => mql);
  return { mql, listeners };
}

describe("useIsMobile", () => {
  const originalWidth = window.innerWidth;

  afterEach(() => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: originalWidth,
    });
    jest.clearAllMocks();
    // restaura comportamento padrao do setup mock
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

  function setWidth(w: number) {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: w,
    });
  }

  it("retorna false em largura desktop e true em mobile (mount)", () => {
    installMatchMedia();
    setWidth(1280);
    const desktop = renderHook(() => useIsMobile());
    expect(desktop.result.current).toBe(false);
    desktop.unmount();

    setWidth(390);
    const mobile = renderHook(() => useIsMobile());
    expect(mobile.result.current).toBe(true);
    mobile.unmount();
  });

  it("onChange do matchMedia atualiza estado (fn#1), e cleanup remove listener", () => {
    const { mql, listeners } = installMatchMedia();
    setWidth(1280);
    const { result, unmount } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
    expect(listeners.size).toBe(1);

    setWidth(375);
    act(() => {
      listeners.forEach((cb) => cb());
    });
    expect(result.current).toBe(true);

    unmount();
    expect(mql.removeEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function)
    );
    expect(listeners.size).toBe(0);
  });
});
