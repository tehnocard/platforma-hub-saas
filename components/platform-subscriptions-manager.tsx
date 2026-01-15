"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { useTranslation } from "react-i18next"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Package, Plug, ShoppingBag, Loader2, Clock, AlertTriangle, CheckCircle } from "lucide-react"
import { getDaysRemaining, isTrialExpired, formatExpireDate, generateTrialExpireDate } from "@/lib/platform-modules"

interface PlatformSubscriptionsManagerProps {
  platformId: string
}

interface ModuleCatalog {
  module_key: string
  display_name: string
  description: string | null
  is_active_default: boolean
  trial_days: number
}

interface ApiCatalog {
  api_key: string
  display_name: string
  description: string | null
  category: string
}

interface ProductCatalog {
  product_key: string
  display_name: string
  description: string | null
  trial_days: number
}

interface Subscription {
  id: string
  module_key: string
  is_active: boolean
  expire_at: string | null
}

export function PlatformSubscriptionsManager({ platformId }: PlatformSubscriptionsManagerProps) {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)

  // Cataloage
  const [modulesCatalog, setModulesCatalog] = useState<ModuleCatalog[]>([])
  const [apisCatalog, setApisCatalog] = useState<ApiCatalog[]>([])
  const [productsCatalog, setProductsCatalog] = useState<ProductCatalog[]>([])

  // Subscripții platformă
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadData()
  }, [platformId])

  async function loadData() {
    setLoading(true)
    try {
      // Încarcă cataloagele din tabelele corecte
      const [modulesRes, apisRes, productsRes, subsRes] = await Promise.all([
        supabase.from("modules_catalog").select("*").order("display_name"),
        supabase.from("modules_api").select("*").order("display_name"),
        supabase.from("modules_products").select("*").order("display_name"),
        supabase.from("platform_subscriptions").select("*").eq("platform_id", platformId),
      ])

      setModulesCatalog(modulesRes.data || [])
      setApisCatalog(apisRes.data || [])
      setProductsCatalog(productsRes.data || [])
      setSubscriptions(subsRes.data || [])
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  function getSubscription(moduleKey: string): Subscription | undefined {
    return subscriptions.find((s) => s.module_key === moduleKey)
  }

  function getModuleStatus(moduleKey: string): { active: boolean; expired: boolean; daysRemaining: number } {
    const sub = getSubscription(moduleKey)
    if (!sub) return { active: false, expired: false, daysRemaining: 0 }

    const expired = isTrialExpired(sub.expire_at)
    const daysRemaining = getDaysRemaining(sub.expire_at)

    return {
      active: sub.is_active && !expired,
      expired,
      daysRemaining,
    }
  }

  async function toggleModule(moduleKey: string, catalog: ModuleCatalog) {
    setSaving(moduleKey)
    try {
      const existingSub = getSubscription(moduleKey)

      if (existingSub) {
        // Toggle existing subscription
        const { error } = await supabase
          .from("platform_subscriptions")
          .update({ is_active: !existingSub.is_active })
          .eq("id", existingSub.id)

        if (error) throw error

        setSubscriptions((prev) => prev.map((s) => (s.id === existingSub.id ? { ...s, is_active: !s.is_active } : s)))
      } else {
        // Create new subscription
        const expireAt = generateTrialExpireDate(catalog.trial_days || 30)

        const { data, error } = await supabase
          .from("platform_subscriptions")
          .insert({
            platform_id: platformId,
            module_key: moduleKey,
            is_active: true,
            expire_at: expireAt,
          })
          .select()
          .single()

        if (error) throw error

        setSubscriptions((prev) => [...prev, data])
      }
    } catch (error) {
      console.error("Error toggling module:", error)
    } finally {
      setSaving(null)
    }
  }

  function renderStatusBadge(moduleKey: string) {
    const status = getModuleStatus(moduleKey)

    if (!getSubscription(moduleKey)) {
      return (
        <Badge variant="secondary" className="bg-slate-700 text-slate-300">
          {t("platform.subscriptions.inactive", "Inactiv")}
        </Badge>
      )
    }

    if (status.expired) {
      return (
        <Badge variant="destructive" className="bg-red-900 text-red-200">
          <AlertTriangle className="w-3 h-3 mr-1" />
          {t("platform.subscriptions.trialExpired", "Trial Expirat")}
        </Badge>
      )
    }

    if (status.active) {
      return (
        <Badge className="bg-green-600 text-white">
          <CheckCircle className="w-3 h-3 mr-1" />
          {status.daysRemaining} {t("platform.subscriptions.daysRemaining", "zile rămase")}
        </Badge>
      )
    }

    return (
      <Badge variant="secondary" className="bg-slate-700 text-slate-300">
        {t("platform.subscriptions.inactive", "Inactiv")}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="modules" className="w-full">
        <TabsList className="bg-slate-800 border-slate-700">
          <TabsTrigger value="modules" className="data-[state=active]:bg-slate-700 text-slate-300">
            <Package className="w-4 h-4 mr-2" />
            {t("platform.subscriptions.modules", "Module")}
          </TabsTrigger>
          <TabsTrigger value="apis" className="data-[state=active]:bg-slate-700 text-slate-300">
            <Plug className="w-4 h-4 mr-2" />
            {t("platform.subscriptions.apis", "Integrări API")}
          </TabsTrigger>
          <TabsTrigger value="products" className="data-[state=active]:bg-slate-700 text-slate-300">
            <ShoppingBag className="w-4 h-4 mr-2" />
            {t("platform.subscriptions.products", "Produse")}
          </TabsTrigger>
        </TabsList>

        {/* Tab Module */}
        <TabsContent value="modules" className="mt-4">
          <div className="grid gap-4">
            {modulesCatalog.length === 0 ? (
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="py-8 text-center text-slate-400">
                  {t("platform.subscriptions.noModules", "Nu există module disponibile.")}
                </CardContent>
              </Card>
            ) : (
              modulesCatalog.map((module) => {
                const status = getModuleStatus(module.module_key)
                const sub = getSubscription(module.module_key)

                return (
                  <Card key={module.module_key} className="bg-slate-900 border-slate-800">
                    <CardContent className="flex items-center justify-between py-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-white font-medium">{module.display_name}</h3>
                          {renderStatusBadge(module.module_key)}
                        </div>
                        {module.description && <p className="text-sm text-slate-400 mt-1">{module.description}</p>}
                        {sub && sub.expire_at && (
                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Expiră: {formatExpireDate(sub.expire_at)}
                          </p>
                        )}
                      </div>
                      <Switch
                        checked={status.active || (sub?.is_active && !status.expired)}
                        onCheckedChange={() => toggleModule(module.module_key, module)}
                        disabled={saving === module.module_key}
                        className="ml-4"
                      />
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </TabsContent>

        {/* Tab API */}
        <TabsContent value="apis" className="mt-4">
          <div className="grid gap-4">
            {apisCatalog.length === 0 ? (
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="py-8 text-center text-slate-400">
                  {t("platform.subscriptions.noApis", "Nu există integrări API disponibile.")}
                </CardContent>
              </Card>
            ) : (
              apisCatalog.map((api) => (
                <Card key={api.api_key} className="bg-slate-900 border-slate-800">
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-white font-medium">{api.display_name}</h3>
                        <Badge variant="outline" className="text-slate-400 border-slate-600">
                          {api.category}
                        </Badge>
                      </div>
                      {api.description && <p className="text-sm text-slate-400 mt-1">{api.description}</p>}
                    </div>
                    <Switch disabled className="ml-4" />
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Tab Produse */}
        <TabsContent value="products" className="mt-4">
          <div className="grid gap-4">
            {productsCatalog.length === 0 ? (
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="py-8 text-center text-slate-400">
                  {t("platform.subscriptions.noProducts", "Nu există tipuri de produse disponibile.")}
                </CardContent>
              </Card>
            ) : (
              productsCatalog.map((product) => (
                <Card key={product.product_key} className="bg-slate-900 border-slate-800">
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex-1">
                      <h3 className="text-white font-medium">{product.display_name}</h3>
                      {product.description && <p className="text-sm text-slate-400 mt-1">{product.description}</p>}
                    </div>
                    <Switch disabled className="ml-4" />
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
