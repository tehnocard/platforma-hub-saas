import { createBrowserClient } from "@supabase/ssr"

let supabaseClient: ReturnType<typeof createBrowserClient> | null = null

export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )
  }
  return supabaseClient
}

export interface MasterConfig {
  id?: number
  created_at?: string
  companyName: string
  logoUrl: string
  cui: string
  regCom: string
  address: string
  phone: string
  email: string
  bankAccounts: BankAccount[]
  nume_domeniu?: string
}

export interface BankAccount {
  id: string
  bankName: string
  ibans: IbanEntry[]
}

export interface IbanEntry {
  id: string
  iban: string
  currency: string
  swift: string
}
