"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Mail, Phone, Building2, AlertCircle } from "lucide-react"
import { useTranslation } from "react-i18next"

type PlatformClient = {
  id: string
  platform_id: string
  client_name: string
  email: string | null
  phone: string | null
  company: string | null
  created_at: string
  is_active: boolean
}

export function PlatformClientsSection() {
  const { t } = useTranslation()
  const [clients, setClients] = useState<PlatformClient[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("platform_clients")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching platform clients:", error)
    } else {
      setClients(data || [])
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400">{t("admin.platformClients.loading")}</p>
      </div>
    )
  }

  return (
    <div className="p-6 bg-slate-950 min-h-screen">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">{t("admin.platformClients.title")}</h1>
        <p className="text-slate-400 mt-2">{t("admin.platformClients.subtitle")}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platformClients.totalClients")}</p>
          <p className="text-2xl font-bold text-white mt-1">{clients.length}</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
          <p className="text-slate-400 text-sm">{t("admin.platformClients.activeClients")}</p>
          <p className="text-2xl font-bold text-green-400 mt-1">{clients.filter((c) => c.is_active).length}</p>
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platformClients.clientName")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platformClients.email")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platformClients.phone")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platformClients.company")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platformClients.platform")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {t("admin.platformClients.creationDate")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-500" />
                    <p>{t("admin.platformClients.noClients")}</p>
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-white font-medium">{client.client_name}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {client.email ? (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-slate-400" />
                          <span className="text-slate-300">{client.email}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500">{t("common.na")}</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {client.phone ? (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-slate-400" />
                          <span className="text-slate-300">{client.phone}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500">{t("common.na")}</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {client.company ? (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-slate-400" />
                          <span className="text-slate-300">{client.company}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500">{t("common.na")}</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-blue-400 font-medium">{client.platform_id}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-slate-300">
                      {new Date(client.created_at).toLocaleDateString("ro-RO")}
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
