jest.mock("next/headers", () => ({
  cookies: jest.fn(),
}));

import { cookies } from "next/headers";
import {
  createSessionToken,
  getSessionUser,
  removeSessionCookie,
  setSessionCookie,
} from "@/lib/auth";

const mockCookies = cookies as jest.Mock;

function cookieStore(value?: string) {
  return {
    get: jest.fn((name: string) =>
      name === "meus_envelopes_session" && value !== undefined
        ? { name, value }
        : undefined
    ),
    set: jest.fn(),
    delete: jest.fn(),
    getAll: jest.fn(() => []),
  };
}

describe("Auth cookies (setSessionCookie/removeSessionCookie/getSessionUser)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("setSessionCookie grava cookie httpOnly com maxAge de 7 dias", async () => {
    const store = cookieStore();
    mockCookies.mockResolvedValue(store);

    await setSessionCookie("token-abc");

    expect(store.set).toHaveBeenCalledWith(
      "meus_envelopes_session",
      "token-abc",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      })
    );
  });

  it("removeSessionCookie deleta o cookie de sessao", async () => {
    const store = cookieStore("x");
    mockCookies.mockResolvedValue(store);

    await removeSessionCookie();

    expect(store.delete).toHaveBeenCalledWith("meus_envelopes_session");
  });

  it("getSessionUser retorna null sem cookie", async () => {
    mockCookies.mockResolvedValue(cookieStore());

    await expect(getSessionUser()).resolves.toBeNull();
  });

  it("getSessionUser retorna null com token invalido/expirado", async () => {
    mockCookies.mockResolvedValue(cookieStore("lixo.invalido.aqui"));
    await expect(getSessionUser()).resolves.toBeNull();

    // token bem formado mas expirado
    const expired = createSessionToken({ id: "9", email: "e@x.com" });
    const [h, b, s] = expired.split(".");
    const payload = JSON.parse(Buffer.from(b, "base64url").toString());
    payload.exp = Math.floor(Date.now() / 1000) - 10;
    // resign nao e possivel sem segredo: adulterar exp invalida assinatura -> null tambem
    const tamperedBody = Buffer.from(JSON.stringify(payload)).toString("base64url");
    mockCookies.mockResolvedValue(cookieStore(`${h}.${tamperedBody}.${s}`));
    await expect(getSessionUser()).resolves.toBeNull();
  });

  it("getSessionUser retorna payload para token valido", async () => {
    const token = createSessionToken({
      id: "user-42",
      email: "qa@exemplo.com",
      name: "QA",
    });
    mockCookies.mockResolvedValue(cookieStore(token));

    const user = await getSessionUser();
    expect(user).toMatchObject({ id: "user-42", email: "qa@exemplo.com", name: "QA" });
  });
});
