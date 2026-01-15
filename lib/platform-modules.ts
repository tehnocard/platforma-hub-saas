// Utilități pentru gestionarea modulelor platformei

export interface ModuleCatalogItem {
  module_key: string
  display_name: string
  description: string | null
  is_active_default: boolean
  trial_days: number
  created_at: string
}

export interface PlatformSubscription {
  id: string
  platform_id: string
  module_key: string
  is_active: boolean
  expire_at: string | null
  created_at: string
}

// Calculează zilele rămase până la expirare
export function getDaysRemaining(expireAt: string | null): number {
  if (!expireAt) return 30 // Default 30 zile dacă nu e setat

  const expireDate = new Date(expireAt)
  const now = new Date()
  const diffTime = expireDate.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  return Math.max(0, diffDays)
}

// Verifică dacă perioada de trial a expirat
export function isTrialExpired(expireAt: string | null): boolean {
  if (!expireAt) return false

  const expireDate = new Date(expireAt)
  const now = new Date()

  return now > expireDate
}

// Formatează data de expirare
export function formatExpireDate(expireAt: string | null, locale = "ro-RO"): string {
  if (!expireAt) return "-"

  return new Date(expireAt).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

// Generează data de expirare pentru trial (de la azi + zile trial)
export function generateTrialExpireDate(trialDays: number): string {
  const expireDate = new Date()
  expireDate.setDate(expireDate.getDate() + trialDays)
  return expireDate.toISOString()
}

// Verifică dacă un modul este activ și valid
export function isModuleActiveAndValid(subscription: PlatformSubscription): boolean {
  if (!subscription.is_active) return false
  if (isTrialExpired(subscription.expire_at)) return false
  return true
}
