import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "meus_envelopes_session";

/**
 * Decodifica o payload do JWT de forma segura e universal (compatível com Edge Runtime e UTF-8)
 */
function decodeJwtPayload(base64Url: string): { id?: string; email?: string; exp?: number } | null {
  try {
    let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) {
      base64 += "=";
    }

    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    const decodedText = new TextDecoder("utf-8").decode(bytes);
    return JSON.parse(decodedText);
  } catch {
    return null;
  }
}

/**
 * Valida a existência e expiração da sessão do Prisma
 */
function isSessionValid(token: string | undefined): boolean {
  if (!token || typeof token !== "string") return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const payload = decodeJwtPayload(parts[1]);
  if (!payload || typeof payload !== "object") return false;

  if (!payload.id || !payload.exp || typeof payload.exp !== "number") {
    return false;
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);
  return payload.exp > nowInSeconds;
}

/**
 * Verifica se existe cookie de sessão do Supabase legado (fallback de compatibilidade)
 */
function hasSupabaseCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some(
    (c) => c.name.startsWith("sb-") && c.name.endsWith("-auth-token") && c.value.length > 0
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isPrismaAuthenticated = isSessionValid(sessionCookie);
  const isSupabaseAuthenticated = hasSupabaseCookie(request);
  const isAuthenticated = isPrismaAuthenticated || isSupabaseAuthenticated;

  const isAuthPage =
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/cadastro" ||
    pathname.startsWith("/cadastro/");

  const isPublicApiOrCallback =
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/api/auth/");

  // 1. Se a rota for pública (callback OAuth, health check), libera imediatamente
  if (isPublicApiOrCallback) {
    return NextResponse.next();
  }

  // 2. Se o usuário autenticado tentar acessar login ou cadastro, redireciona para o dashboard
  if (isAuthenticated && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 3. Se o usuário acessar a página raiz "/"
  if (pathname === "/") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 4. Se não estiver autenticado e tentar acessar rotas protegidas (não-auth)
  if (!isAuthenticated && !isAuthPage) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Intercepta todas as rotas da aplicação, exceto:
     * - Arquivos estáticos (_next/static, _next/image)
     * - Favicon, sitemap, robots, manifest
     * - Extensões de arquivos estáticos (.svg, .png, .jpg, .css, .woff2, etc.)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|manifest\\.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot|css|js)$).*)",
  ],
};
