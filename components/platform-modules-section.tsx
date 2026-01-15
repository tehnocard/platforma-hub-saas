"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Box, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import { useTranslation } from "react-i18next"

type PlatformModule = {
  id: string
  platform_id: string
  module_name: string
  is_active: boolean
  activated_at: string | null
}

export function PlatformModulesSection() {
  const { t } = useTranslation()
  const [modules, setModules] = useState<PlatformModule[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchModules()
  }, [])

  const fetchModules = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("platform_modules")
      .select("*")
      .order("platform_id", { ascending: true })

    if (error) {
      console.error("Error fetching modules:", error)
    } else {
      setModules(data || [])
    }
    setLoading(false)
  }

  const groupedModules = modules.reduce(
    (acc, module) => {
      if (!acc[module.platform_id]) {
        acc[module.platform_id] = []
      }
      acc[module.platform_id].push(module)
      return acc
    },
    {} as Record<string, PlatformModule[]>,
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400">{t("admin.platformModules.loading")}</p>
      </div>
    )
  }

  return (
    <div className="p-6 bg-slate-950 min-h-screen">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">{t("admin.platformModules.title")}</h1>
        <p className="text-slate-400 mt-2">{t("admin.platformModules.subtitle")}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platformModules.totalModules")}</p>
          <p className="text-2xl font-bold text-white mt-1">{modules.length}</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platformModules.active")}</p>
          <p className="text-2xl font-bold text-green-400 mt-1">{modules.filter((m) => m.is_active).length}</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platformModules.inactive")}</p>
          <p className="text-2xl font-bold text-slate-400 mt-1">{modules.filter((m) => !m.is_active).length}</p>
        </div>
      </div>

      {/* Grouped by Platform */}
      <div className="space-y-4">
        {Object.keys(groupedModules).length === 0 ? (
          <div className="bg-slate-900 rounded-lg border border-slate-800 p-8 text-center">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-500" />
            <p className="text-slate-400">{t("admin.platformModules.noModules")}</p>
          </div>
        ) : (
          Object.entries(groupedModules).map(([platformId, platformModules]) => (
            <div key={platformId} className="bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
              <div className="bg-slate-800 px-4 py-3 border-b border-slate-700">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Box className="h-5 w-5 text-blue-400" />
                  {t("admin.platformModules.platform")} {platformId}
                </h3>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {platformModules.map((module) => (
                    <div
                      key={module.id}
                      className={`p-4 rounded-lg border ${
                        module.is_active ? "bg-green-400/10 border-green-400/30" : "bg-slate-800 border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">{module.module_name}</span>
                        {module.is_active ? (
                          <CheckCircle2 className="h-5 w-5 text-green-400" />
                        ) : (
                          <XCircle className="h-5 w-5 text-slate-500" />
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {module.is_active
                          ? `${t("admin.platformModules.activated")} ${new Date(module.activated_at!).toLocaleDateString("ro-RO")}`
                          : t("admin.platformModules.inactiveStatus")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
