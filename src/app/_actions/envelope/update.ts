"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";

const envelopeSchema = z.object({
  name: z.string().min(1),
  value: z.coerce.number(),
  type: z.enum(["PERCENTAGE", "MONETARY"]),
  baseEnvelopeId: z.string().nullable().optional(),
});

export async function update(id: string, formData: FormData) {
  const { user } = await getAuthenticatedUser();

  const rawBaseEnvelopeId = formData.get("baseEnvelopeId");
  const parsed = envelopeSchema.parse({
    name: formData.get("name") as string,
    value: formData.get("value") as string,
    type: formData.get("type") as string,
    baseEnvelopeId:
      typeof rawBaseEnvelopeId === "string" && rawBaseEnvelopeId.trim() !== ""
        ? rawBaseEnvelopeId.trim()
        : null,
  });

  const existingEnvelope = await prisma.envelope.findFirst({
    where: {
      id,
      OR: [{ userId: user.id }, { isGlobal: true }],
    },
  });

  if (!existingEnvelope) {
    throw new Error("Envelope não encontrado.");
  }

  // Verificar se outro envelope do mesmo usuário já possui esse nome
  if (parsed.name !== existingEnvelope.name) {
    const duplicate = await prisma.envelope.findFirst({
      where: {
        name: parsed.name,
        userId: user.id,
        id: { not: id },
      },
    });

    if (duplicate) {
      throw new Error("Já existe um envelope com este nome.");
    }
  }

  const dataToUpdate: {
    name: string;
    value: number;
    type: "PERCENTAGE" | "MONETARY";
    baseEnvelopeId?: string | null;
  } = {
    name: parsed.name,
    value: parsed.value,
    type: parsed.type,
  };

  if (parsed.type === "PERCENTAGE") {
    dataToUpdate.baseEnvelopeId = parsed.baseEnvelopeId || null;
  }

  const updated = await prisma.envelope.update({
    where: { id },
    data: dataToUpdate,
  });

  revalidatePath("/dashboard");
  revalidatePath("/envelopes");

  return { success: true, data: updated };
}
