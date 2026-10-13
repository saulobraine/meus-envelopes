jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      update: jest.fn(),
    },
  },
}));

jest.mock("@/lib/supabase/server", () => ({
  getAuthenticatedUser: jest.fn(),
}));

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

import { updateUserProfile } from "@/app/_actions/user/updateUserProfile";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

describe("Server Actions - User (updateUserProfile)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deve atualizar o nome do usuário e revalidar a rota /configuracoes", async () => {
    (getAuthenticatedUser as jest.Mock).mockResolvedValue({
      user: { id: "user-test-profile" },
    });
    (prisma.user.update as jest.Mock).mockResolvedValue({});

    const formData = new FormData();
    formData.set("name", "Novo Nome de Usuário");

    await updateUserProfile(formData);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-test-profile" },
      data: { name: "Novo Nome de Usuário" },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/configuracoes");
  });

  it("deve lançar erro se o usuário não for encontrado ou não autenticado", async () => {
    (getAuthenticatedUser as jest.Mock).mockResolvedValue({ user: null });

    const formData = new FormData();
    formData.set("name", "Teste");

    await expect(updateUserProfile(formData)).rejects.toThrow(
      "Usuário não autenticado."
    );
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
