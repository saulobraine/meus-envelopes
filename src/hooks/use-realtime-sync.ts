"use client";

import { useEffect, useCallback, useRef } from "react";
import { subscribeToDataChanges, AppDataEventType } from "@/lib/events";

interface RealtimeSyncOptions {
  eventTypes?: AppDataEventType[];
  enableFocusRefetch?: boolean;
  intervalMs?: number;
}

/**
 * Hook para atualizar dados em tempo real utilizando useEffect e useCallback
 */
export function useRealtimeSync(
  fetchFn: () => void | Promise<void>,
  options: RealtimeSyncOptions = {}
) {
  const {
    eventTypes,
    enableFocusRefetch = true,
    intervalMs,
  } = options;

  const fetchRef = useRef(fetchFn);

  useEffect(() => {
    fetchRef.current = fetchFn;
  }, [fetchFn]);

  const handleRefresh = useCallback(() => {
    fetchRef.current();
  }, []);

  useEffect(() => {
    // 1. Ouvinte para eventos de alteração disparados pelo app
    const unsubscribe = subscribeToDataChanges(() => {
      handleRefresh();
    }, eventTypes);

    // 2. Ouvinte de foco e visibilidade da janela
    const handleFocusOrVisibility = () => {
      if (document.visibilityState === "visible") {
        handleRefresh();
      }
    };

    if (enableFocusRefetch && typeof window !== "undefined") {
      window.addEventListener("focus", handleFocusOrVisibility);
      document.addEventListener("visibilitychange", handleFocusOrVisibility);
    }

    // 3. Intervalo periódico opcional
    let intervalId: NodeJS.Timeout | undefined;
    if (intervalMs && intervalMs > 0) {
      intervalId = setInterval(handleRefresh, intervalMs);
    }

    return () => {
      unsubscribe();
      if (enableFocusRefetch && typeof window !== "undefined") {
        window.removeEventListener("focus", handleFocusOrVisibility);
        document.removeEventListener("visibilitychange", handleFocusOrVisibility);
      }
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [handleRefresh, eventTypes, enableFocusRefetch, intervalMs]);

  return { refresh: handleRefresh };
}
