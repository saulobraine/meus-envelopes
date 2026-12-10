import { act, renderHook } from "@testing-library/react";
import { reducer, toast, useToast } from "@/hooks/use-toast";

type ToastItem = { id: string; title?: string; open?: boolean };

function stateWith(...toasts: ToastItem[]) {
  return { toasts } as Parameters<typeof reducer>[0];
}

describe("use-toast reducer", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("ADD_TOAST prepende e limita a TOAST_LIMIT=1", () => {
    const s1 = reducer(stateWith({ id: "1" }), {
      type: "ADD_TOAST",
      toast: { id: "2", title: "novo" } as never,
    });
    expect(s1.toasts).toHaveLength(1);
    expect(s1.toasts[0].id).toBe("2");
  });

  it("UPDATE_TOAST mescla apenas o toast correspondente", () => {
    const s = reducer(stateWith({ id: "1", title: "a", open: true }), {
      type: "UPDATE_TOAST",
      toast: { id: "1", title: "b" } as never,
    });
    expect(s.toasts[0].title).toBe("b");
    expect(s.toasts[0].open).toBe(true);
  });

  it("DISMISS_TOAST com toastId fecha so aquele e agenda remocao", () => {
    const s = reducer(
      stateWith({ id: "1", open: true }, { id: "2", open: true }),
      { type: "DISMISS_TOAST", toastId: "1" }
    );
    expect(s.toasts.find((t) => t.id === "1")?.open).toBe(false);
    expect(s.toasts.find((t) => t.id === "2")?.open).toBe(true);
  });

  it("DISMISS_TOAST sem toastId fecha todos", () => {
    const s = reducer(stateWith({ id: "1", open: true }), {
      type: "DISMISS_TOAST",
    });
    expect(s.toasts[0].open).toBe(false);
  });

  it("REMOVE_TOAST com toastId filtra; sem toastId limpa tudo", () => {
    const base = stateWith({ id: "1" }, { id: "2" });
    expect(reducer(base, { type: "REMOVE_TOAST", toastId: "1" }).toasts).toHaveLength(1);
    expect(reducer(base, { type: "REMOVE_TOAST" }).toasts).toHaveLength(0);
  });
});

describe("use-toast toast()/dismiss()/update()", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it("toast() adiciona, update() altera e onOpenChange(false) dispara dismiss", () => {
    const { result } = renderHook(() => useToast());
    let handle!: ReturnType<typeof toast>;
    act(() => {
      handle = toast({ title: "Olá", description: "mundo" });
    });
    expect(handle.id).toBeTruthy();
    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0].title).toBe("Olá");

    act(() => {
      handle.update({ id: handle.id, title: "Atualizado" } as never);
    });
    expect(result.current.toasts[0].title).toBe("Atualizado");

    // onOpenChange(false) chama dismiss interno
    const onOpenChange = (
      result.current.toasts[0] as unknown as {
        onOpenChange?: (open: boolean) => void;
      }
    ).onOpenChange;
    act(() => {
      onOpenChange?.(false);
    });
    expect(result.current.toasts[0].open).toBe(false);

    act(() => {
      handle.dismiss();
    });
    expect(result.current.toasts[0].open).toBe(false);
  });

  it("useToast().dismiss(toastId) e dismiss() global funcionam", () => {
    const { result } = renderHook(() => useToast());
    let h!: ReturnType<typeof toast>;
    act(() => {
      h = toast({ title: "x" });
    });
    act(() => {
      result.current.dismiss(h.id);
    });
    expect(result.current.toasts[0].open).toBe(false);

    act(() => {
      result.current.dismiss();
    });
    expect(result.current.toasts[0].open).toBe(false);
  });

  it("addToRemoveQueue: segundo dismiss do mesmo id nao duplica timer; timer remove apos delay", () => {
    const { result } = renderHook(() => useToast());
    let h!: ReturnType<typeof toast>;
    act(() => {
      h = toast({ title: "temp" });
    });
    act(() => {
      result.current.dismiss(h.id);
    });
    // nao pode lancar nem empilhar outro timer (early-return no Map)
    act(() => {
      result.current.dismiss(h.id);
    });
    expect(result.current.toasts).toHaveLength(1);
    act(() => {
      jest.advanceTimersByTime(1000001);
    });
    expect(result.current.toasts).toHaveLength(0);
  });
});
