import { notifyDataChanged, subscribeToDataChanges } from "@/lib/events";

describe("events (notifyDataChanged/subscribeToDataChanges)", () => {
  it("notifica assinantes sem filtro e com filtro por tipo", () => {
    const all = jest.fn();
    const txOnly = jest.fn();
    const unsubAll = subscribeToDataChanges(all);
    const unsubTx = subscribeToDataChanges(txOnly, ["transactions"]);

    notifyDataChanged("transactions");
    expect(all).toHaveBeenCalledTimes(1);
    expect(txOnly).toHaveBeenCalledTimes(1);
    expect(all.mock.calls[0][0]).toMatchObject({ type: "transactions" });
    expect(typeof all.mock.calls[0][0].timestamp).toBe("number");

    notifyDataChanged("envelopes");
    expect(all).toHaveBeenCalledTimes(2);
    expect(txOnly).toHaveBeenCalledTimes(1); // filtrado

    notifyDataChanged("all");
    expect(all).toHaveBeenCalledTimes(3);
    expect(txOnly).toHaveBeenCalledTimes(2); // "all" sempre passa

    notifyDataChanged(); // default "all" — tambem atravessa o filtro (detail.type === "all")
    expect(all).toHaveBeenCalledTimes(4);
    expect(txOnly).toHaveBeenCalledTimes(3);

    unsubAll();
    unsubTx();
    notifyDataChanged("transactions");
    expect(all).toHaveBeenCalledTimes(4);
    expect(txOnly).toHaveBeenCalledTimes(3);
  });

  it("handler customEvent (L43) tolera detail sem type quando sem filtro", () => {
    const cb = jest.fn();
    const unsub = subscribeToDataChanges(cb);
    window.dispatchEvent(new CustomEvent("app:data-changed", { detail: {} }));
    expect(cb).toHaveBeenCalledTimes(1);
    unsub();
  });
});
