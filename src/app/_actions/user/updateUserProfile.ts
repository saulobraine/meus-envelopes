"use server";

import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateUserProfile(formData: FormData) {
  const name = formData.get("name") as string;
  const { user } = await getAuthenticatedUser();

  if (!user || !user.id) {
    throw new Error("Usuário não autenticado.");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { name },
  });

  revalidatePath("/configuracoes");
}
