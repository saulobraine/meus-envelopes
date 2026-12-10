import { getAuthenticatedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Home() {
  try {
    const { user } = await getAuthenticatedUser();
    if (user) {
      redirect("/dashboard");
    }
  } catch {
    // Não autenticado
  }

  redirect("/login");
}
