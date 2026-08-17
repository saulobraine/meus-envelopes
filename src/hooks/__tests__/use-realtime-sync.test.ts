/**
 * Testes para o hook useRealtimeSync
 */

import { renderHook, act } from "@testing-library/react";
import { useRealtimeSync } from "../use-realtime-sync";
import { notifyDataChanged } from "@/lib/events";

describe("useRealtimeSync", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deve chamar a função de busca ao disparar notifyDataChanged", () => {
    const mockFetch = jest.fn();

    renderHook(() =>
      useRealtimeSync(mockFetch, { eventTypes: ["envelopes"] })
    );

    expect(mockFetch).not.toHaveBeenCalled();

    act(() => {
      notifyDataChanged("envelopes");
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("não deve chamar a função de busca se o evento for de outro tipo não assinado", () => {
    const mockFetch = jest.fn();

    renderHook(() =>
      useRealtimeSync(mockFetch, { eventTypes: ["envelopes"] })
    );

    act(() => {
      notifyDataChanged("receivables");
    });

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("deve chamar a função de busca quando o tipo for 'all'", () => {
    const mockFetch = jest.fn();

    renderHook(() =>
      useRealtimeSync(mockFetch, { eventTypes: ["transactions"] })
    );

    act(() => {
      notifyDataChanged("all");
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("deve chamar a função de busca no evento de foco da janela", () => {
    const mockFetch = jest.fn();

    renderHook(() =>
      useRealtimeSync(mockFetch, { enableFocusRefetch: true })
    );

    act(() => {
      window.dispatchEvent(new Event("focus"));
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
