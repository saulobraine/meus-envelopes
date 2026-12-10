import { renderHook } from "@testing-library/react";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";

function keydown(init: KeyboardEventInit) {
  const ev = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  window.dispatchEvent(ev);
  return ev;
}

describe("useKeyboardShortcut", () => {
  it("dispara onTrigger com combinacao exata e preventDefault", () => {
    const onTrigger = jest.fn();
    renderHook(() =>
      useKeyboardShortcut({ ctrl: true, key: "k", onTrigger })
    );
    const ev = keydown({ key: "K", ctrlKey: true, metaKey: false });
    expect(onTrigger).toHaveBeenCalledTimes(1);
    expect(ev.defaultPrevented).toBe(true);
  });

  it("aceita metaKey (Mac) e respeita preventDefault=false", () => {
    const onTrigger = jest.fn();
    renderHook(() =>
      useKeyboardShortcut({ ctrl: true, key: "s", onTrigger, preventDefault: false })
    );
    const ev = keydown({ key: "s", metaKey: true });
    expect(onTrigger).toHaveBeenCalledTimes(1);
    expect(ev.defaultPrevented).toBe(false);
  });

  it("nao dispara com modificadores divergentes ou tecla diferente", () => {
    const onTrigger = jest.fn();
    renderHook(() => useKeyboardShortcut({ key: "n", onTrigger }));
    keydown({ key: "n", ctrlKey: true }); // ctrl inesperado
    keydown({ key: "x" }); // tecla diferente
    keydown({ key: "n", shiftKey: true }); // shift inesperado
    expect(onTrigger).not.toHaveBeenCalled();
    keydown({ key: "N" }); // case-insensitive, sem modificadores
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it("remove listener no unmount", () => {
    const onTrigger = jest.fn();
    const { unmount } = renderHook(() =>
      useKeyboardShortcut({ key: "m", onTrigger })
    );
    unmount();
    keydown({ key: "m" });
    expect(onTrigger).not.toHaveBeenCalled();
  });
});
