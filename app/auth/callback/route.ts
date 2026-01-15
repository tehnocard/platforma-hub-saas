import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

async function createPlatformSubscriptionsServer(supabase: any, platformId: string, trialDays = 30) {
  const expireAt = new Date()
  expireAt.setDate(expireAt.getDate() + trialDays)
  const expireAtISO = expireAt.toISOString()

  // 1. Preia toate modulele din catalog
  const { data: modules } = await supabase.from("modules_catalog").select("module_key, is_active_default")

  if (modules && modules.length > 0) {
    const subscriptions = modules.map((module: any) => ({
      platform_id: platformId,
      module_key: module.module_key,
      is_active: module.is_active_default || false,
      subscription_type: "trial",
      expire_at: expireAtISO,
    }))

    await supabase.from("platform_subscriptions").insert(subscriptions)
  }

  // 2. Preia toate API-urile din catalog
  const { data: apis } = await supabase.from("modules_api").select("api_key")

  if (apis && apis.length > 0) {
    const apiSettings = apis.map((api: any) => ({
      platform_id: platformId,
      api_key: api.api_key,
      is_active: false,
      status: "inactive",
      trial_expires_at: expireAtISO,
      api_config: {},
      expire_at: expireAtISO,
    }))

    await supabase.from("platform_api_settings").insert(apiSettings)
  }

  // 3. Preia toate produsele din catalog
  const { data: products } = await supabase.from("modules_products").select("product_module_key")

  if (products && products.length > 0) {
    const productSettings = products.map((product: any) => ({
      platform_id: platformId,
      product_module_key: product.product_module_key,
      is_active: false,
      status: "inactive",
      trial_expires_at: expireAtISO,
    }))

    await supabase.from("platform_product_settings").insert(productSettings)
  }
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const language = requestUrl.searchParams.get("language") || "ro"

  console.log("[v0] Auth callback:", { code: !!code, language })

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
            } catch {
              // Cookie handling poate fi problematic în middleware
            }
          },
        },
      },
    )

    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      console.log("[v0] User authenticated:", data.user.id)

      const { data: beneficiaryPlatform, error: bpError } = await supabase
        .from("beneficiaries_platform")
        .select("id, platform_id, beneficiary_id")
        .eq("beneficiary_id", data.user.id)
        .single()

      console.log("[v0] Beneficiary platform check:", { beneficiaryPlatform, bpError })

      // Dacă nu există, creăm beneficiar și platformă
      if (bpError || !beneficiaryPlatform) {
        console.log("[v0] Creating new beneficiary and platform for user:", data.user.id)

        const { data: hubConfig } = await supabase.from("hub_master_config").select("*").eq("is_active", true).single()

        const trialDays = 30 // Default sau din config

        // Generare ID-uri
        const platformIdGenerated = `PL-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
        const domainId = `DOM-${Math.random().toString(36).substring(2, 6).toUpperCase()}`

        // 1. Creăm înregistrarea în beneficiaries
        const { data: newBeneficiary, error: beneficiaryError } = await supabase
          .from("beneficiaries")
          .insert([
            {
              first_name: data.user.user_metadata?.full_name?.split(" ")[0] || "",
              last_name: data.user.user_metadata?.full_name?.split(" ").slice(1).join(" ") || "",
              email: data.user.email,
              language: language,
              status: "asteptare",
            },
          ])
          .select()
          .single()

        console.log("[v0] Beneficiary created:", { newBeneficiary, beneficiaryError })

        if (!beneficiaryError && newBeneficiary) {
          // 2. Creăm platforma în platform_template
          const { data: newPlatform, error: platformError } = await supabase
            .from("platform_template")
            .insert([
              {
                beneficiary_id: newBeneficiary.id,
                domain_name: "",
                domain_id: domainId,
                platform_id: platformIdGenerated,
                language: language,
                default_language: language,
                status: "Așteptare",
                white_label_active: false,
              },
            ])
            .select()
            .single()

          console.log("[v0] Platform template created:", { newPlatform, platformError })

          if (!platformError && newPlatform) {
            // 3. Creăm legătura în beneficiaries_platform
            const { error: bpInsertError } = await supabase.from("beneficiaries_platform").insert([
              {
                beneficiary_id: data.user.id, // auth user id
                domain_name: "",
                domain_id: domainId,
                platform_id: platformIdGenerated,
                selected_language: language,
                status: "Așteptare",
              },
            ])

            console.log("[v0] Beneficiaries platform link created:", { bpInsertError })

            // 4. Creăm subscripțiile pentru toate modulele din cataloage
            await createPlatformSubscriptionsServer(supabase, platformIdGenerated, trialDays)
            console.log("[v0] Platform subscriptions created for:", platformIdGenerated)

            // Redirect către platforma nou creată
            return NextResponse.redirect(new URL(`/platform/${platformIdGenerated}`, requestUrl.origin))
          }
        }
      } else if (beneficiaryPlatform) {
        // Beneficiar existent - redirect la platforma existentă
        console.log("[v0] Redirecting to existing platform:", beneficiaryPlatform.platform_id)
        return NextResponse.redirect(new URL(`/platform/${beneficiaryPlatform.platform_id}`, requestUrl.origin))
      }

      // Fallback: verifică rolul și redirect corespunzător
      const { data: userRole } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id).single()

      if (userRole?.role === "admin") {
        return NextResponse.redirect(new URL("/admin", requestUrl.origin))
      }

      return NextResponse.redirect(new URL("/admin", requestUrl.origin))
    }

    console.error("[v0] Auth error:", error)
  }

  // Eroare: redirect către login
  return NextResponse.redirect(new URL("/login?error=auth_failed", requestUrl.origin))
}
