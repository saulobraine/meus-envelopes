"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function remove(id: string) {
  const { user } = await getAuthenticatedUser();

  const existing = await prisma.envelope.findFirst({
    where: {
      id,
      userId: user.id,
      isDeletable: true,
    },
  });

  if (!existing) {
    throw new Error("Envelope não encontrado ou não pode ser excluído.");
  }

  await prisma.envelope.delete({
    where: { id },
  });

  revalidatePath("/dashboard");
  revalidatePath("/envelopes");
}
