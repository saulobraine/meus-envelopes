jest.mock("@supabase/ssr", () => ({
  createServerClient: jest.fn(() => ({ kind: "supabase-server-client" })),
}));

jest.mock("next/headers", () => ({
  cookies: jest.fn(),
}));

jest.mock("@/lib/auth", () => ({
  getSessionUser: jest.fn(),
}));

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";

const mockCreateServerClient = createServerClient as jest.Mock;
const mockCookies = cookies as jest.Mock;
const mockGetSessionUser = getSessionUser as jest.Mock;

function store(withCookies: Array<{ name: string; value: string }> = []) {
  return {
    getAll: jest.fn(() => withCookies),
    set: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
  };
}

describe("supabase/server createClient", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.SUPABASE_INTERNAL_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_ANON_KEY;
  });

  it("cria client com defaults e expoe getAll/setAll funcionais", async () => {
    const s = store([{ name: "sb", value: "v1" }]);
    mockCookies.mockResolvedValue(s);

    const client = await createClient();
    expect(client).toEqual({ kind: "supabase-server-client" });
    expect(mockCreateServerClient).toHaveBeenCalledWith(
      "http://127.0.0.1:54321",
      "dummy-key",
      expect.objectContaining({ cookies: expect.any(Object) })
    );

    const opts = mockCreateServerClient.mock.calls[0][2];
    expect(opts.cookies.getAll()).toEqual([{ name: "sb", value: "v1" }]);

    opts.cookies.setAll([
      { name: "a", value: "1", options: { path: "/" } },
      { name: "b", value: "2", options: {} },
    ]);
    expect(s.set).toHaveBeenCalledWith("a", "1", { path: "/" });
    expect(s.set).toHaveBeenCalledWith("b", "2", {});
  });

  it("usa env vars quando definidas e ignora erro de setAll em Server Component", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_ANON_KEY = "anon-key-123";
    const s = store();
    s.set.mockImplementation(() => {
      throw new Error("Cannot set cookie in Server Component");
    });
    mockCookies.mockResolvedValue(s);

    await createClient();
    expect(mockCreateServerClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "anon-key-123",
      expect.anything()
    );

    const opts = mockCreateServerClient.mock.calls[0][2];
    expect(() =>
      opts.cookies.setAll([{ name: "x", value: "y", options: {} }])
    ).not.toThrow();
  });

  it("getAuthenticatedUser mapeia sessao valida para shape Supabase", async () => {
    mockGetSessionUser.mockResolvedValue({
      id: "u-1",
      email: "qa@exemplo.com",
      name: "QA",
    });

    await expect(getAuthenticatedUser()).resolves.toEqual({
      user: {
        id: "u-1",
        email: "qa@exemplo.com",
        user_metadata: { full_name: "QA", name: "QA" },
      },
    });
  });

  it("getAuthenticatedUser lanca quando nao ha sessao", async () => {
    mockGetSessionUser.mockResolvedValue(null);
    await expect(getAuthenticatedUser()).rejects.toThrow(
      "User not authenticated."
    );
  });
});
