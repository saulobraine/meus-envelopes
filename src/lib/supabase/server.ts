"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";

export async function createClient() {
  const cookieStore = await cookies();

  const supabaseUrl =
    process.env.SUPABASE_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    "http://127.0.0.1:54321";

  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "dummy-key";

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Ignorado em Server Components
        }
      },
    },
  });
}

/**
 * Obtém o usuário autenticado de forma 100% local e ultrarrápida a partir do Prisma / Cookie
 */
export async function getAuthenticatedUser() {
  const sessionUser = await getSessionUser();
  if (sessionUser) {
    return {
      user: {
        id: sessionUser.id,
        email: sessionUser.email,
        user_metadata: {
          full_name: sessionUser.name,
          name: sessionUser.name,
        },
      },
    };
  }

  // Falha instantânea (sem chamada de rede externa ou timeouts)
  throw new Error("User not authenticated.");
}
