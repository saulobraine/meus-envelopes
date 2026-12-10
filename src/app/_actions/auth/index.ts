"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword, createSessionToken, setSessionCookie, removeSessionCookie, getSessionUser } from "@/lib/auth";
import { loginSchema, signUpSchema, type LoginFormData, type SignUpFormData } from "@/lib/validations/auth";
import { revalidatePath } from "next/cache";

export type AuthActionResult = {
  success: boolean;
  error?: string;
};

/**
 * Cria uma nova conta de usuário via Prisma
 */
export async function registerWithPassword(data: SignUpFormData): Promise<AuthActionResult> {
  try {
    const validated = signUpSchema.safeParse(data);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0]?.message || "Dados inválidos." };
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.data.email.toLowerCase().trim() },
    });

    if (existingUser) {
      return { success: false, error: "Este e-mail já está cadastrado. Tente entrar." };
    }

    const hashedPassword = await hashPassword(validated.data.password);

    const user = await prisma.user.create({
      data: {
        email: validated.data.email.toLowerCase().trim(),
        name: validated.data.name.trim(),
        password: hashedPassword,
      },
    });

    const token = createSessionToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    await setSessionCookie(token);
    revalidatePath("/", "layout");

    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro desconhecido";
    return { success: false, error: "Erro ao criar conta: " + message };
  }
}

/**
 * Realiza login do usuário com e-mail e senha via Prisma
 */
export async function loginWithPassword(data: LoginFormData): Promise<AuthActionResult> {
  try {
    const validated = loginSchema.safeParse(data);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0]?.message || "Dados inválidos." };
    }

    const user = await prisma.user.findUnique({
      where: { email: validated.data.email.toLowerCase().trim() },
    });

    if (!user || !user.password) {
      return { success: false, error: "E-mail ou senha incorretos." };
    }

    const isValid = await verifyPassword(validated.data.password, user.password);
    if (!isValid) {
      return { success: false, error: "E-mail ou senha incorretos." };
    }

    const token = createSessionToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    await setSessionCookie(token);
    revalidatePath("/", "layout");

    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro desconhecido";
    return { success: false, error: "Erro ao autenticar: " + message };
  }
}

/**
 * Obtém o usuário da sessão ativa atual
 */
export async function getCurrentUser() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return null;
  return {
    id: sessionUser.id,
    email: sessionUser.email,
    name: sessionUser.name,
  };
}

/**
 * Encerra a sessão do usuário
 */
export async function logoutAction(): Promise<void> {
  await removeSessionCookie();
  revalidatePath("/", "layout");
}
