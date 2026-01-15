"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Calendar, Globe, Tag, AlertCircle } from "lucide-react"
import { useTranslation } from "react-i18next"

type Platform = {
  id: string
  created_at: string
  expiry_date: string | null
  beneficiary_id: string
  domain_name: string
  domain_id: string
  platform_id: string
  language: string
  logo_url: string | null
  status: "Activ" | "Așteptare" | "Expirat" | "Renunțare"
}

export function PlatformsSection() {
  const { t } = useTranslation()
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchPlatforms()
  }, [])

  const fetchPlatforms = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("platform_template")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching platforms:", error)
    } else {
      setPlatforms(data || [])
    }
    setLoading(false)
  }

  const getStatusColor = (status: Platform["status"]) => {
    switch (status) {
      case "Activ":
        return "text-green-400 bg-green-400/10"
      case "Așteptare":
        return "text-yellow-400 bg-yellow-400/10"
      case "Expirat":
        return "text-red-400 bg-red-400/10"
      case "Renunțare":
        return "text-slate-400 bg-slate-400/10"
      default:
        return "text-slate-400 bg-slate-400/10"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400">{t("admin.platforms.loading")}</p>
      </div>
    )
  }

  return (
    <div className="p-6 bg-slate-950 min-h-screen">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">{t("admin.platforms.title")}</h1>
        <p className="text-slate-400 mt-2">{t("admin.platforms.subtitle")}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platforms.totalPlatforms")}</p>
          <p className="text-2xl font-bold text-white mt-1">{platforms.length}</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platforms.active")}</p>
          <p className="text-2xl font-bold text-green-400 mt-1">
            {platforms.filter((p) => p.status === "Activ").length}
          </p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platforms.pending")}</p>
          <p className="text-2xl font-bold text-yellow-400 mt-1">
            {platforms.filter((p) => p.status === "Așteptare").length}
          </p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platforms.expired")}</p>
          <p className="text-2xl font-bold text-red-400 mt-1">
            {platforms.filter((p) => p.status === "Expirat").length}
          </p>
        </div>
      </div>

      {/* Platforms Table */}
      <div className="bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platforms.platformId")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platforms.domain")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platforms.beneficiary")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platforms.status")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platforms.expiry")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platforms.language")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {platforms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-500" />
                    <p>{t("admin.platforms.noPlatforms")}</p>
                  </td>
                </tr>
              ) : (
                platforms.map((platform) => (
                  <tr key={platform.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-blue-400" />
                        <span className="text-white font-medium">{platform.platform_id}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-slate-400" />
                        <span className="text-slate-300">{platform.domain_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-slate-300">{platform.beneficiary_id}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(platform.status)}`}>
                        {platform.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        {platform.expiry_date
                          ? new Date(platform.expiry_date).toLocaleDateString("ro-RO")
                          : t("common.na")}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-slate-300 uppercase">{platform.language}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
