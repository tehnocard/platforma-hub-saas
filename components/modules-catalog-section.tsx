"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Plus, Pencil, Trash2, Save, X, Boxes, Calendar } from "lucide-react"
import { useTranslation } from "react-i18next"

interface ModuleCatalog {
  id: string
  module_key: string
  display_name: string
  description: string
  is_active_default: boolean
  created_at: string
  expire_at: string | null
}

export function ModulesCatalogSection() {
  const { t } = useTranslation()
  const [modules, setModules] = useState<ModuleCatalog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingModule, setEditingModule] = useState<ModuleCatalog | null>(null)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [trialDays, setTrialDays] = useState(30)

  const [newModule, setNewModule] = useState({
    module_key: "",
    display_name: "",
    description: "",
    is_active_default: false,
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const fetchModules = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from("modules_catalog")
        .select("*")
        .order("created_at", { ascending: false })

      if (fetchError) throw fetchError

      setModules(data || [])
    } catch (err) {
      console.error("Error fetching modules:", err)
      setError(err instanceof Error ? err.message : "Error loading modules")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchModules()
  }, [])

  const handleAddModule = async () => {
    if (!newModule.module_key || !newModule.display_name) return

    try {
      const expireDate = new Date()
      expireDate.setDate(expireDate.getDate() + trialDays)

      const { error: insertError } = await supabase.from("modules_catalog").insert({
        module_key: newModule.module_key,
        display_name: newModule.display_name,
        description: newModule.description,
        is_active_default: newModule.is_active_default,
        expire_at: expireDate.toISOString(),
      })

      if (insertError) throw insertError

      setNewModule({ module_key: "", display_name: "", description: "", is_active_default: false })
      setIsAddingNew(false)
      fetchModules()
    } catch (err) {
      console.error("Error adding module:", err)
      setError(err instanceof Error ? err.message : "Error adding module")
    }
  }

  const handleUpdateModule = async () => {
    if (!editingModule) return

    try {
      const { error: updateError } = await supabase
        .from("modules_catalog")
        .update({
          module_key: editingModule.module_key,
          display_name: editingModule.display_name,
          description: editingModule.description,
          is_active_default: editingModule.is_active_default,
          expire_at: editingModule.expire_at,
        })
        .eq("id", editingModule.id)

      if (updateError) throw updateError

      setEditingModule(null)
      fetchModules()
    } catch (err) {
      console.error("Error updating module:", err)
      setError(err instanceof Error ? err.message : "Error updating module")
    }
  }

  const handleDeleteModule = async (id: string) => {
    if (!confirm(t("admin.modulesCatalog.confirmDelete"))) return

    try {
      const { error: deleteError } = await supabase.from("modules_catalog").delete().eq("id", id)

      if (deleteError) throw deleteError

      fetchModules()
    } catch (err) {
      console.error("Error deleting module:", err)
      setError(err instanceof Error ? err.message : "Error deleting module")
    }
  }

  const handleUpdateTrialDays = async () => {
    try {
      const expireDate = new Date()
      expireDate.setDate(expireDate.getDate() + trialDays)

      const { error: updateError } = await supabase
        .from("modules_catalog")
        .update({ expire_at: expireDate.toISOString() })
        .is("expire_at", null)

      if (updateError) throw updateError

      fetchModules()
    } catch (err) {
      console.error("Error updating trial days:", err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2 text-slate-400">{t("admin.modulesCatalog.loading")}</span>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{t("admin.modulesCatalog.title")}</h1>
          <p className="text-slate-400 mt-1">{t("admin.modulesCatalog.subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchModules}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("admin.dashboard.refresh")}
          </Button>
          <Button onClick={() => setIsAddingNew(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t("admin.modulesCatalog.addModule")}
          </Button>
        </div>
      </div>

      {error && (
        <Card className="bg-red-900/20 border-red-800">
          <CardContent className="p-4 text-red-400">{error}</CardContent>
        </Card>
      )}

      {/* Trial Days Configuration */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-white flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {t("admin.modulesCatalog.trialSettings")}
          </CardTitle>
          <CardDescription className="text-slate-400">{t("admin.modulesCatalog.trialSettingsDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Label className="text-slate-300">{t("admin.modulesCatalog.trialDays")}</Label>
            <Input
              type="number"
              value={trialDays}
              onChange={(e) => setTrialDays(Number.parseInt(e.target.value) || 30)}
              className="w-24 bg-slate-800 border-slate-700 text-white"
              min={1}
              max={365}
            />
            <span className="text-slate-400">{t("admin.modulesCatalog.days")}</span>
            <Button variant="secondary" size="sm" onClick={handleUpdateTrialDays}>
              {t("admin.modulesCatalog.applyToNew")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Boxes className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{modules.length}</p>
                <p className="text-sm text-slate-400">{t("admin.modulesCatalog.totalModules")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-600/20 rounded-lg">
                <Boxes className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{modules.filter((m) => m.is_active_default).length}</p>
                <p className="text-sm text-slate-400">{t("admin.modulesCatalog.activeByDefault")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-600/20 rounded-lg">
                <Calendar className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{trialDays}</p>
                <p className="text-sm text-slate-400">{t("admin.modulesCatalog.trialPeriod")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add New Module Form */}
      {isAddingNew && (
        <Card className="bg-slate-900 border-slate-800 border-blue-500/50">
          <CardHeader>
            <CardTitle className="text-white">{t("admin.modulesCatalog.addNewModule")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300">{t("admin.modulesCatalog.moduleKey")}</Label>
                <Input
                  value={newModule.module_key}
                  onChange={(e) => setNewModule({ ...newModule, module_key: e.target.value })}
                  placeholder="ex: sales_funnel"
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">{t("admin.modulesCatalog.displayName")}</Label>
                <Input
                  value={newModule.display_name}
                  onChange={(e) => setNewModule({ ...newModule, display_name: e.target.value })}
                  placeholder="ex: Sales Funnel"
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
            </div>
            <div>
              <Label className="text-slate-300">{t("admin.modulesCatalog.description")}</Label>
              <Textarea
                value={newModule.description}
                onChange={(e) => setNewModule({ ...newModule, description: e.target.value })}
                placeholder={t("admin.modulesCatalog.descriptionPlaceholder")}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={newModule.is_active_default}
                onCheckedChange={(checked) => setNewModule({ ...newModule, is_active_default: checked })}
              />
              <Label className="text-slate-300">{t("admin.modulesCatalog.activeByDefaultLabel")}</Label>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setIsAddingNew(false)}>
                <X className="h-4 w-4 mr-2" />
                {t("common.cancel")}
              </Button>
              <Button onClick={handleAddModule}>
                <Save className="h-4 w-4 mr-2" />
                {t("common.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modules List */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">{t("admin.modulesCatalog.modulesList")}</CardTitle>
        </CardHeader>
        <CardContent>
          {modules.length === 0 ? (
            <p className="text-slate-400 text-center py-8">{t("admin.modulesCatalog.noModules")}</p>
          ) : (
            <div className="space-y-3">
              {modules.map((module) => (
                <div
                  key={module.id}
                  className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700"
                >
                  {editingModule?.id === module.id ? (
                    // Edit Mode
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          value={editingModule.module_key}
                          onChange={(e) => setEditingModule({ ...editingModule, module_key: e.target.value })}
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <Input
                          value={editingModule.display_name}
                          onChange={(e) => setEditingModule({ ...editingModule, display_name: e.target.value })}
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                      </div>
                      <Textarea
                        value={editingModule.description}
                        onChange={(e) => setEditingModule({ ...editingModule, description: e.target.value })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={editingModule.is_active_default}
                            onCheckedChange={(checked) =>
                              setEditingModule({ ...editingModule, is_active_default: checked })
                            }
                          />
                          <Label className="text-slate-300">{t("admin.modulesCatalog.activeByDefaultLabel")}</Label>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setEditingModule(null)}>
                            <X className="h-4 w-4" />
                          </Button>
                          <Button size="sm" onClick={handleUpdateModule}>
                            <Save className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <>
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-white font-medium">{module.display_name}</h3>
                          <Badge variant="outline" className="text-slate-400 border-slate-600">
                            {module.module_key}
                          </Badge>
                          {module.is_active_default && (
                            <Badge className="bg-green-600/20 text-green-400 border-green-600/30">
                              {t("admin.modulesCatalog.activeDefault")}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-400 mt-1">{module.description}</p>
                        {module.expire_at && (
                          <p className="text-xs text-slate-500 mt-1">
                            Trial: {new Date(module.expire_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingModule(module)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteModule(module.id)}>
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
