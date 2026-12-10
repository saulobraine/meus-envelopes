/**
 * Sistema de eventos do cliente para sincronização e atualização de dados em tempo real
 */

export type AppDataEventType =
  | "transactions"
  | "envelopes"
  | "receivables"
  | "recurring"
  | "dashboard"
  | "all";

export interface AppDataChangeEventDetail {
  type?: AppDataEventType;
  timestamp: number;
}

const EVENT_NAME = "app:data-changed";

/**
 * Notifica todos os ouvintes do app que determinados dados foram alterados
 */
export function notifyDataChanged(type: AppDataEventType = "all") {
  if (typeof window === "undefined") return;

  const event = new CustomEvent<AppDataChangeEventDetail>(EVENT_NAME, {
    detail: {
      type,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);
}

/**
 * Registra um ouvinte para alterações de dados
 */
export function subscribeToDataChanges(
  callback: (detail: AppDataChangeEventDetail) => void,
  types?: AppDataEventType[]
) {
  if (typeof window === "undefined") return () => {};

  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<AppDataChangeEventDetail>;
    const detail = customEvent.detail;

    if (!types || !detail?.type || detail.type === "all" || types.includes(detail.type)) {
      callback(detail);
    }
  };

  window.addEventListener(EVENT_NAME, handler);

  return () => {
    window.removeEventListener(EVENT_NAME, handler);
  };
}
