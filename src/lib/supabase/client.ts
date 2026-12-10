import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  // Fallbacks defensivos (mesmo padrao de server.ts): sem as variaveis
  // NEXT_PUBLIC_SUPABASE_*, o browser client usa placeholders locais e nunca
  // lanca excecao de construcao — a app roda no modo Prisma nativo.
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321'

  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-key'

  return createBrowserClient(supabaseUrl, supabaseKey)
}
