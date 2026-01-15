"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Users,
  Package,
  ShoppingCart,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Settings,
  BarChart3,
  Loader2,
} from "lucide-react"
import { getDaysRemaining, isTrialExpired } from "@/lib/platform-modules"

interface PlatformDashboardProps {
  platformId: string
}

interface DashboardStats {
  totalModules: number
  activeModules: number
  totalCustomers: number
  totalOrders: number
  totalAffiliates: number
  trialDaysRemaining: number
}

interface ModuleStatus {
  module_key: string
  display_name: string
  is_active: boolean
  expire_at: string | null
}

export function PlatformDashboard({ platformId }: PlatformDashboardProps) {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    totalModules: 0,
    activeModules: 0,
    totalCustomers: 0,
    totalOrders: 0,
    totalAffiliates: 0,
    trialDaysRemaining: 30,
  })
  const [modules, setModules] = useState<ModuleStatus[]>([])
  const [platformInfo, setPlatformInfo] = useState<any>(null)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadDashboardData()
  }, [platformId])

  async function loadDashboardData() {
    setLoading(true)
    try {
      // Informatii platforma
      const { data: platform } = await supabase
        .from("platform_template")
        .select("*")
        .eq("platform_id", platformId)
        .single()

      setPlatformInfo(platform)

      // Module subscriptions
      const { data: subscriptions } = await supabase
        .from("platform_subscriptions")
        .select(`
          *,
          modules_catalog:module_key (
            display_name
          )
        `)
        .eq("platform_id", platformId)

      const modulesList = (subscriptions || []).map((sub: any) => ({
        module_key: sub.module_key,
        display_name: sub.modules_catalog?.display_name || sub.module_key,
        is_active: sub.is_active,
        expire_at: sub.expire_at,
      }))

      setModules(modulesList)

      // Clienti
      const { count: customersCount } = await supabase
        .from("platform_customers")
        .select("*", { count: "exact", head: true })
        .eq("platform_id", platformId)

      // Comenzi
      const { count: ordersCount } = await supabase
        .from("platform_orders")
        .select("*", { count: "exact", head: true })
        .eq("platform_id", platformId)

      // Afiliati
      const { count: affiliatesCount } = await supabase
        .from("platform_affiliates")
        .select("*", { count: "exact", head: true })
        .eq("platform_id", platformId)

      // Calcul zile trial ramase (din primul modul cu expire_at)
      const firstExpire = subscriptions?.find((s: any) => s.expire_at)?.expire_at
      const trialDays = firstExpire ? getDaysRemaining(firstExpire) : 30

      setStats({
        totalModules: modulesList.length,
        activeModules: modulesList.filter((m) => m.is_active).length,
        totalCustomers: customersCount || 0,
        totalOrders: ordersCount || 0,
        totalAffiliates: affiliatesCount || 0,
        trialDaysRemaining: trialDays,
      })
    } catch (error) {
      console.error("Error loading dashboard:", error)
    } finally {
      setLoading(false)
    }
  }

  function getModuleStatusIcon(module: ModuleStatus) {
    if (!module.is_active) {
      return <Clock className="h-4 w-4 text-slate-400" />
    }
    if (isTrialExpired(module.expire_at)) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />
    }
    return <CheckCircle className="h-4 w-4 text-green-500" />
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{t("platform.dashboard.title", "Dashboard Platformă")}</h1>
          <p className="text-slate-400 mt-1">
            {t("platform.dashboard.subtitle", "Bun venit în panoul de control al platformei tale")}
          </p>
        </div>
        {platformInfo && (
          <Badge variant="outline" className="text-blue-400 border-blue-500">
            ID: {platformId}
          </Badge>
        )}
      </div>

      {/* Trial Alert */}
      {stats.trialDaysRemaining <= 7 && stats.trialDaysRemaining > 0 && (
        <Card className="bg-yellow-900/20 border-yellow-700">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            <p className="text-yellow-200">
              {t(
                "platform.dashboard.trialAlert",
                `Perioada de trial expiră în ${stats.trialDaysRemaining} zile. Activează un plan pentru a continua.`,
              )}
            </p>
            <Button size="sm" className="ml-auto bg-yellow-600 hover:bg-yellow-700">
              {t("platform.dashboard.upgradePlan", "Upgrade Plan")}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <Package className="h-4 w-4" />
              {t("platform.dashboard.activeModules", "Module Active")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">{stats.activeModules}</span>
              <span className="text-slate-500">/ {stats.totalModules}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <Users className="h-4 w-4" />
              {t("platform.dashboard.customers", "Clienți")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-3xl font-bold text-white">{stats.totalCustomers}</span>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              {t("platform.dashboard.orders", "Comenzi")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-3xl font-bold text-white">{stats.totalOrders}</span>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              {t("platform.dashboard.affiliates", "Afiliați")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-3xl font-bold text-white">{stats.totalAffiliates}</span>
          </CardContent>
        </Card>
      </div>

      {/* Trial Status & Modules Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trial Status */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              {t("platform.dashboard.trialStatus", "Status Trial")}
            </CardTitle>
            <CardDescription className="text-slate-400">
              {t("platform.dashboard.trialStatusDesc", "Perioada de încercare gratuită")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-300">{t("platform.dashboard.daysRemaining", "Zile rămase")}</span>
              <span className="text-2xl font-bold text-white">{stats.trialDaysRemaining}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  stats.trialDaysRemaining > 14
                    ? "bg-green-500"
                    : stats.trialDaysRemaining > 7
                      ? "bg-yellow-500"
                      : "bg-red-500"
                }`}
                style={{ width: `${Math.min(100, (stats.trialDaysRemaining / 30) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {t("platform.dashboard.trialInfo", "După expirare, modulele inactive vor fi dezactivate automat.")}
            </p>
          </CardContent>
        </Card>

        {/* Modules Overview */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Package className="h-5 w-5 text-purple-500" />
              {t("platform.dashboard.modulesOverview", "Module Disponibile")}
            </CardTitle>
            <CardDescription className="text-slate-400">
              {t("platform.dashboard.modulesOverviewDesc", "Status-ul modulelor tale")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {modules.slice(0, 5).map((module) => (
                <div
                  key={module.module_key}
                  className="flex items-center justify-between p-2 bg-slate-800/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {getModuleStatusIcon(module)}
                    <span className="text-white">{module.display_name}</span>
                  </div>
                  <Badge
                    variant={module.is_active ? "default" : "secondary"}
                    className={module.is_active ? "bg-green-600" : "bg-slate-700"}
                  >
                    {module.is_active ? t("common.active", "Activ") : t("common.inactive", "Inactiv")}
                  </Badge>
                </div>
              ))}
              {modules.length > 5 && (
                <p className="text-sm text-slate-500 text-center">
                  +{modules.length - 5} {t("platform.dashboard.moreModules", "module suplimentare")}
                </p>
              )}
              {modules.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">
                  {t("platform.dashboard.noModules", "Nu există module configurate")}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">{t("platform.dashboard.quickActions", "Acțiuni Rapide")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
            >
              <Settings className="h-5 w-5" />
              <span>{t("platform.dashboard.settings", "Setări")}</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
            >
              <Package className="h-5 w-5" />
              <span>{t("platform.dashboard.manageModules", "Module")}</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
            >
              <Users className="h-5 w-5" />
              <span>{t("platform.dashboard.viewCustomers", "Clienți")}</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
            >
              <BarChart3 className="h-5 w-5" />
              <span>{t("platform.dashboard.analytics", "Rapoarte")}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
