import { createServerClient } from "@supabase/ssr"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rute publice care nu necesită autentificare
  const PUBLIC_ROUTES = ["/register", "/login", "/auth/callback", "/terms", "/privacy", "/forgot-password"]

  // Verifică dacă ruta este publică
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Creează client Supabase pentru middleware
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    },
  )

  // Verifică sesiunea
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession()

  // Dacă nu e autentificat și încearcă să acceseze rute protejate
  if (!session && (pathname.startsWith("/admin") || pathname.startsWith("/platform"))) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Verificare rol ADMIN pentru /admin - verifică în tabela user_roles, coloana role
  if (pathname.startsWith("/admin") && session?.user) {
    const { data: userRole } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id).single()

    if (!userRole || userRole.role !== "admin") {
      return NextResponse.redirect(new URL("/unauthorized", request.url))
    }
  }

  return response
}

export const config = {
  matcher: ["/admin/:path*", "/platform/:path*", "/register", "/login"],
}
