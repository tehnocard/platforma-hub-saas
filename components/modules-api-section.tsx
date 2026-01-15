"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Plus, Pencil, Trash2, Save, X, Plug, Search } from "lucide-react"
import { useTranslation } from "react-i18next"

interface ModuleApi {
  id: string
  api_key: string
  display_name: string
  category: string
  description: string
  created_at: string
}

export function ModulesApiSection() {
  const { t } = useTranslation()
  const [apis, setApis] = useState<ModuleApi[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingApi, setEditingApi] = useState<ModuleApi | null>(null)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")

  const [newApi, setNewApi] = useState({
    api_key: "",
    display_name: "",
    category: "",
    description: "",
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const fetchApis = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from("modules_api")
        .select("*")
        .order("category", { ascending: true })

      if (fetchError) throw fetchError

      setApis(data || [])
    } catch (err) {
      console.error("Error fetching APIs:", err)
      setError(err instanceof Error ? err.message : "Error loading APIs")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApis()
  }, [])

  const categories = [...new Set(apis.map((api) => api.category))]

  const filteredApis = apis.filter((api) => {
    const matchesSearch =
      api.display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      api.api_key.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || api.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const handleAddApi = async () => {
    if (!newApi.api_key || !newApi.display_name || !newApi.category) return

    try {
      const { error: insertError } = await supabase.from("modules_api").insert({
        api_key: newApi.api_key,
        display_name: newApi.display_name,
        category: newApi.category,
        description: newApi.description,
      })

      if (insertError) throw insertError

      setNewApi({ api_key: "", display_name: "", category: "", description: "" })
      setIsAddingNew(false)
      fetchApis()
    } catch (err) {
      console.error("Error adding API:", err)
      setError(err instanceof Error ? err.message : "Error adding API")
    }
  }

  const handleUpdateApi = async () => {
    if (!editingApi) return

    try {
      const { error: updateError } = await supabase
        .from("modules_api")
        .update({
          api_key: editingApi.api_key,
          display_name: editingApi.display_name,
          category: editingApi.category,
          description: editingApi.description,
        })
        .eq("id", editingApi.id)

      if (updateError) throw updateError

      setEditingApi(null)
      fetchApis()
    } catch (err) {
      console.error("Error updating API:", err)
      setError(err instanceof Error ? err.message : "Error updating API")
    }
  }

  const handleDeleteApi = async (id: string) => {
    if (!confirm(t("admin.modulesApi.confirmDelete"))) return

    try {
      const { error: deleteError } = await supabase.from("modules_api").delete().eq("id", id)

      if (deleteError) throw deleteError

      fetchApis()
    } catch (err) {
      console.error("Error deleting API:", err)
      setError(err instanceof Error ? err.message : "Error deleting API")
    }
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      facturare: "bg-blue-600/20 text-blue-400 border-blue-600/30",
      marketing: "bg-purple-600/20 text-purple-400 border-purple-600/30",
      comunicare: "bg-green-600/20 text-green-400 border-green-600/30",
      plati: "bg-yellow-600/20 text-yellow-400 border-yellow-600/30",
      analytics: "bg-orange-600/20 text-orange-400 border-orange-600/30",
    }
    return colors[category.toLowerCase()] || "bg-slate-600/20 text-slate-400 border-slate-600/30"
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2 text-slate-400">{t("admin.modulesApi.loading")}</span>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{t("admin.modulesApi.title")}</h1>
          <p className="text-slate-400 mt-1">{t("admin.modulesApi.subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchApis}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("admin.dashboard.refresh")}
          </Button>
          <Button onClick={() => setIsAddingNew(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t("admin.modulesApi.addApi")}
          </Button>
        </div>
      </div>

      {error && (
        <Card className="bg-red-900/20 border-red-800">
          <CardContent className="p-4 text-red-400">{error}</CardContent>
        </Card>
      )}

      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder={t("admin.modulesApi.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-white"
            >
              <option value="all">{t("admin.modulesApi.allCategories")}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Plug className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{apis.length}</p>
                <p className="text-sm text-slate-400">{t("admin.modulesApi.totalApis")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-600/20 rounded-lg">
                <Plug className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{categories.length}</p>
                <p className="text-sm text-slate-400">{t("admin.modulesApi.totalCategories")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-600/20 rounded-lg">
                <Plug className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{filteredApis.length}</p>
                <p className="text-sm text-slate-400">{t("admin.modulesApi.filteredResults")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isAddingNew && (
        <Card className="bg-slate-900 border-slate-800 border-blue-500/50">
          <CardHeader>
            <CardTitle className="text-white">{t("admin.modulesApi.addNewApi")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300">{t("admin.modulesApi.apiKey")}</Label>
                <Input
                  value={newApi.api_key}
                  onChange={(e) => setNewApi({ ...newApi, api_key: e.target.value })}
                  placeholder="ex: vies-tva"
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">{t("admin.modulesApi.displayName")}</Label>
                <Input
                  value={newApi.display_name}
                  onChange={(e) => setNewApi({ ...newApi, display_name: e.target.value })}
                  placeholder="ex: Validare VIES-TVA"
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
            </div>
            <div>
              <Label className="text-slate-300">{t("admin.modulesApi.category")}</Label>
              <Input
                value={newApi.category}
                onChange={(e) => setNewApi({ ...newApi, category: e.target.value })}
                placeholder="ex: facturare"
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label className="text-slate-300">{t("admin.modulesApi.description")}</Label>
              <Textarea
                value={newApi.description}
                onChange={(e) => setNewApi({ ...newApi, description: e.target.value })}
                placeholder={t("admin.modulesApi.descriptionPlaceholder")}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setIsAddingNew(false)}>
                <X className="h-4 w-4 mr-2" />
                {t("common.cancel")}
              </Button>
              <Button onClick={handleAddApi}>
                <Save className="h-4 w-4 mr-2" />
                {t("common.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">{t("admin.modulesApi.apisList")}</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredApis.length === 0 ? (
            <p className="text-slate-400 text-center py-8">{t("admin.modulesApi.noApis")}</p>
          ) : (
            <div className="space-y-3">
              {filteredApis.map((api) => (
                <div
                  key={api.id}
                  className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700"
                >
                  {editingApi?.id === api.id ? (
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        <Input
                          value={editingApi.api_key}
                          onChange={(e) => setEditingApi({ ...editingApi, api_key: e.target.value })}
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <Input
                          value={editingApi.display_name}
                          onChange={(e) => setEditingApi({ ...editingApi, display_name: e.target.value })}
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <Input
                          value={editingApi.category}
                          onChange={(e) => setEditingApi({ ...editingApi, category: e.target.value })}
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                      </div>
                      <Textarea
                        value={editingApi.description}
                        onChange={(e) => setEditingApi({ ...editingApi, description: e.target.value })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="sm" onClick={() => setEditingApi(null)}>
                          <X className="h-4 w-4" />
                        </Button>
                        <Button size="sm" onClick={handleUpdateApi}>
                          <Save className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-white font-medium">{api.display_name}</h3>
                          <Badge variant="outline" className="text-slate-400 border-slate-600">
                            {api.api_key}
                          </Badge>
                          <Badge className={getCategoryColor(api.category)}>{api.category}</Badge>
                        </div>
                        <p className="text-sm text-slate-400 mt-1">{api.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingApi(api)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteApi(api.id)}>
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
