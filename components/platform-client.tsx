"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "react-i18next"
import i18n from "@/lib/i18n"
import {
  Settings,
  Users,
  Share2,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Crown,
  Sparkles,
  Package,
  LayoutDashboard,
} from "lucide-react"
import { PlatformSubscriptionsManager } from "@/components/platform-subscriptions-manager"
import { PlatformDashboard } from "@/components/platform-dashboard"

interface Platform {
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
  white_label_active: boolean
}

interface Module {
  id: string
  platform_id: string
  module_name: string
  is_active: boolean
  activated_at: string | null
}

const LANGUAGES = [
  { code: "ro", name: "Română (Romanian)" },
  { code: "en", name: "English" },
  { code: "es", name: "Español (Spanish)" },
  { code: "fr", name: "Français (French)" },
  { code: "de", name: "Deutsch (German)" },
  { code: "it", name: "Italiano (Italian)" },
  { code: "pt", name: "Português (Portuguese)" },
  { code: "hu", name: "Magyar (Hungarian)" },
  { code: "pl", name: "Polski (Polish)" },
  { code: "cs", name: "Čeština (Czech)" },
  { code: "sk", name: "Slovenčina (Slovak)" },
  { code: "bg", name: "Български (Bulgarian)" },
  { code: "ru", name: "Русский (Russian)" },
  { code: "uk", name: "Українська (Ukrainian)" },
  { code: "sv", name: "Svenska (Swedish)" },
  { code: "no", name: "Norsk (Norwegian)" },
  { code: "da", name: "Dansk (Danish)" },
  { code: "fi", name: "Suomi (Finnish)" },
  { code: "nl", name: "Nederlands (Dutch)" },
  { code: "el", name: "Ελληνικά (Greek)" },
  { code: "zh", name: "中文 (Chinese)" },
  { code: "ja", name: "日本語 (Japanese)" },
  { code: "he", name: "עברית (Hebrew)" },
  { code: "ar", name: "العربية (Arabic)" },
]

const MODULE_NAMES = {
  CLIENTS: "Clienți",
  AFFILIATES: "Afiliați",
  INVOICES: "Facturi",
}

type SectionType = "dashboard" | "settings" | "subscriptions" | "clients" | "affiliates" | "invoices"

export function PlatformClient({ platformId }: { platformId: string }) {
  const { t } = useTranslation()

  const [platform, setPlatform] = useState<Platform | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [errorDetails, setErrorDetails] = useState<string | null>(null)
  const [showSettingsDialog, setShowSettingsDialog] = useState(false)
  const [showAccountDialog, setShowAccountDialog] = useState(false)
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [activeSection, setActiveSection] = useState<SectionType>("dashboard")
  const [editedPlatform, setEditedPlatform] = useState<Platform | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadPlatformData()
  }, [platformId])

  useEffect(() => {
    if (platform?.language && i18n.language !== platform.language) {
      i18n.changeLanguage(platform.language)
    }
  }, [platform?.language])

  async function loadPlatformData() {
    setErrorDetails(null)

    try {
      const { data: platformData, error: platformError } = await supabase
        .from("platform_template")
        .select("*")
        .eq("platform_id", platformId)
        .single()

      if (platformError) {
        setErrorDetails(JSON.stringify(platformError, null, 2))
        throw platformError
      }

      if (!platformData) {
        setErrorDetails(t("platform.notFound"))
        setPlatform(null)
        setLoading(false)
        return
      }

      setPlatform(platformData)
      setEditedPlatform(platformData)

      // Încarcă subscripțiile din noua tabelă platform_subscriptions
      const { data: subscriptionsData, error: subscriptionsError } = await supabase
        .from("platform_subscriptions")
        .select("*")
        .eq("platform_id", platformId)

      if (!subscriptionsError && subscriptionsData) {
        // Mapează subscripțiile la structura modulelor pentru compatibilitate
        const mappedModules = subscriptionsData.map((sub: any) => ({
          id: sub.id,
          platform_id: sub.platform_id,
          module_name: sub.module_key,
          is_active: sub.is_active,
          activated_at: sub.created_at,
        }))
        setModules(mappedModules)
      } else {
        // Fallback la vechea tabelă platform_modules
        const { data: modulesData } = await supabase.from("platform_modules").select("*").eq("platform_id", platformId)

        setModules(modulesData || [])
      }
    } catch (error: any) {
      if (!errorDetails) {
        setErrorDetails(error?.message || t("common.error"))
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveSettings() {
    if (!editedPlatform) return

    setIsSaving(true)
    try {
      const updatedData = { ...editedPlatform }

      if (editedPlatform.domain_name !== platform?.domain_name) {
        const domainWithoutProtocol = editedPlatform.domain_name.replace(/^https?:\/\//, "").replace(/^www\./, "")
        const domainParts = domainWithoutProtocol.split(".")
        const domainPrefix = domainParts[0]
          .toUpperCase()
          .replace(/[^A-Z]/g, "")
          .slice(0, 2)
          .padEnd(2, "X")

        const beneficiaryNumber = platform?.beneficiary_id.split("-")[1] || "01"

        updatedData.domain_id = domainPrefix
        updatedData.platform_id = `${domainPrefix}-${beneficiaryNumber}`

        const { data: existingPlatform } = await supabase
          .from("platform_template")
          .select("platform_id")
          .eq("platform_id", updatedData.platform_id)
          .neq("id", editedPlatform.id)
          .single()

        if (existingPlatform) {
          alert(t("platform.settings.duplicatePrefix"))
          setIsSaving(false)
          return
        }
      }

      if (logoFile) {
        setUploadingLogo(true)

        const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"]
        if (!validTypes.includes(logoFile.type)) {
          alert(t("platform.settings.invalidFile"))
          setUploadingLogo(false)
          setIsSaving(false)
          return
        }

        if (logoFile.size > 5 * 1024 * 1024) {
          alert(t("platform.settings.fileTooLarge"))
          setUploadingLogo(false)
          setIsSaving(false)
          return
        }

        try {
          const formData = new FormData()
          formData.append("file", logoFile)

          const uploadResponse = await fetch("/api/upload-logo", {
            method: "POST",
            body: formData,
          })

          if (!uploadResponse.ok) {
            throw new Error("Eroare la upload logo")
          }

          const { url } = await uploadResponse.json()
          updatedData.logo_url = url
        } catch (uploadError) {
          alert(t("platform.settings.uploadError"))
          setUploadingLogo(false)
          setIsSaving(false)
          return
        } finally {
          setUploadingLogo(false)
        }
      }

      const { error: updateError } = await supabase
        .from("platform_template")
        .update({
          ...updatedData,
          default_language: editedPlatform.language,
        })
        .eq("id", editedPlatform.id)

      if (updateError) throw updateError

      await loadPlatformData()
      setShowSettingsDialog(false)
      setLogoFile(null)
      setLogoPreview(null)
      alert(t("platform.settings.saved"))
    } catch (error) {
      alert(t("platform.settings.errorSaving"))
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogoButtonClick = () => {
    if (!platform?.white_label_active) {
      setShowPremiumModal(true)
      return
    }
    document.getElementById("logo-input")?.click()
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"]
    if (!validTypes.includes(file.type)) {
      alert(t("platform.settings.invalidFile"))
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(t("platform.settings.fileTooLarge"))
      return
    }

    setLogoFile(file)

    const reader = new FileReader()
    reader.onloadend = () => {
      setLogoPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  function getStatusColor(status: string) {
    switch (status) {
      case "Activ":
      case t("platform.statuses.active"):
        return "text-green-400"
      case "Așteptare":
      case t("platform.statuses.pending"):
        return "text-yellow-400"
      case "Expirat":
      case t("platform.statuses.expired"):
        return "text-red-400"
      case "Renunțare":
      case t("platform.statuses.cancelled"):
        return "text-gray-400"
      default:
        return "text-slate-400"
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "Activ":
        return <CheckCircle2 className="w-5 h-5" />
      case "Așteptare":
        return <Clock className="w-5 h-5" />
      case "Expirat":
        return <XCircle className="w-5 h-5" />
      case "Renunțare":
        return <AlertCircle className="w-5 h-5" />
      default:
        return null
    }
  }

  function isModuleActive(moduleName: string) {
    return modules.find((m) => m.module_name === moduleName)?.is_active || false
  }

  function toggleModule(moduleName: string) {
    setModules((prev) => prev.map((m) => (m.module_name === moduleName ? { ...m, is_active: !m.is_active } : m)))
  }

  function renderActiveSection() {
    switch (activeSection) {
      case "dashboard":
        return <PlatformDashboard platformId={platformId} />
      case "subscriptions":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white">{t("platform.subscriptions.title")}</h1>
            </div>
            <PlatformSubscriptionsManager platformId={platformId} />
          </div>
        )
      case "clients":
        return (
          <div className="bg-slate-900 rounded-lg border border-slate-800 p-8">
            <h1 className="text-2xl font-bold text-white mb-4">{t("platform.sidebar.clients")}</h1>
            <p className="text-slate-400">{t("platform.comingSoon", "Această secțiune este în dezvoltare.")}</p>
          </div>
        )
      case "affiliates":
        return (
          <div className="bg-slate-900 rounded-lg border border-slate-800 p-8">
            <h1 className="text-2xl font-bold text-white mb-4">{t("platform.sidebar.affiliates")}</h1>
            <p className="text-slate-400">{t("platform.comingSoon", "Această secțiune este în dezvoltare.")}</p>
          </div>
        )
      case "invoices":
        return (
          <div className="bg-slate-900 rounded-lg border border-slate-800 p-8">
            <h1 className="text-2xl font-bold text-white mb-4">{t("platform.sidebar.invoices")}</h1>
            <p className="text-slate-400">{t("platform.comingSoon", "Această secțiune este în dezvoltare.")}</p>
          </div>
        )
      default:
        return <PlatformDashboard platformId={platformId} />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-white text-xl">{t("platform.loading", "Se încarcă platforma...")}</p>
      </div>
    )
  }

  if (!platform) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-8">
        <div className="max-w-2xl w-full bg-slate-900 rounded-lg border border-slate-800 p-8">
          <h1 className="text-red-400 text-2xl font-bold mb-4">
            {t("platform.notFound", "Platforma nu a fost găsită")}
          </h1>
          <div className="space-y-4">
            <div className="bg-slate-800 p-4 rounded">
              <p className="text-slate-300 font-semibold mb-2">{t("platform.searchedId", "ID căutat:")}</p>
              <p className="text-white font-mono">{platformId}</p>
            </div>

            {errorDetails && (
              <div className="bg-red-900/20 border border-red-800 p-4 rounded">
                <p className="text-red-400 font-semibold mb-2">{t("platform.errorDetails", "Detalii eroare:")}</p>
                <pre className="text-red-300 text-sm overflow-x-auto whitespace-pre-wrap font-mono">{errorDetails}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <aside className="sidebar w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          {platform.logo_url ? (
            <img
              src={platform.logo_url || "/placeholder.svg"}
              alt="Logo"
              className="w-full h-auto max-h-20 object-contain"
            />
          ) : null}
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Button
            onClick={() => setActiveSection("dashboard")}
            variant="ghost"
            className={`w-full justify-start ${
              activeSection === "dashboard"
                ? "bg-slate-800 text-white"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" />
            {t("platform.sidebar.dashboard", "Dashboard")}
          </Button>

          <Button
            onClick={() => setShowSettingsDialog(true)}
            variant="ghost"
            className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <Settings className="w-5 h-5 mr-3" />
            {t("platform.sidebar.settings")}
          </Button>

          <Button
            onClick={() => setActiveSection("subscriptions")}
            variant="ghost"
            className={`w-full justify-start ${
              activeSection === "subscriptions"
                ? "bg-slate-800 text-white"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Package className="w-5 h-5 mr-3" />
            {t("platform.sidebar.subscriptions", "Gestionare Module")}
          </Button>

          <div className="pt-4 border-t border-slate-800">
            <p className="text-slate-500 text-xs uppercase mb-2 px-3">{t("platform.sidebar.modules", "Module")}</p>

            <Button
              onClick={() => isModuleActive(MODULE_NAMES.CLIENTS) && setActiveSection("clients")}
              disabled={!isModuleActive(MODULE_NAMES.CLIENTS)}
              variant="ghost"
              className={`w-full justify-start ${
                isModuleActive(MODULE_NAMES.CLIENTS)
                  ? activeSection === "clients"
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                  : "text-slate-600 cursor-not-allowed"
              }`}
            >
              <Users className="w-5 h-5 mr-3" />
              {t("platform.sidebar.clients")}
            </Button>

            <Button
              onClick={() => isModuleActive(MODULE_NAMES.AFFILIATES) && setActiveSection("affiliates")}
              disabled={!isModuleActive(MODULE_NAMES.AFFILIATES)}
              variant="ghost"
              className={`w-full justify-start ${
                isModuleActive(MODULE_NAMES.AFFILIATES)
                  ? activeSection === "affiliates"
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                  : "text-slate-600 cursor-not-allowed"
              }`}
            >
              <Share2 className="w-5 h-5 mr-3" />
              {t("platform.sidebar.affiliates")}
            </Button>

            <Button
              onClick={() => isModuleActive(MODULE_NAMES.INVOICES) && setActiveSection("invoices")}
              disabled={!isModuleActive(MODULE_NAMES.INVOICES)}
              variant="ghost"
              className={`w-full justify-start ${
                isModuleActive(MODULE_NAMES.INVOICES)
                  ? activeSection === "invoices"
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                  : "text-slate-600 cursor-not-allowed"
              }`}
            >
              <FileText className="w-5 h-5 mr-3" />
              {t("platform.sidebar.invoices")}
            </Button>
          </div>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-slate-900 border-b border-slate-800 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            {platform.logo_url && (
              <div className="w-10 h-10">
                <img
                  src={platform.logo_url || "/placeholder.svg"}
                  alt="Platform Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div>
              <p className="text-slate-400 text-sm">{t("platform.domain", "Domeniu")}</p>
              <p className="text-white font-medium">{platform.domain_name}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">{t("platform.platformId", "ID Platformă")}</p>
              <p className="text-white font-medium">{platform.platform_id}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">{t("platform.language", "Limbă")}</p>
              <p className="text-white font-medium uppercase">{platform.language}</p>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-slate-400 text-sm">{t("platform.statusLabel")}</p>
              <div className={`flex items-center gap-2 ${getStatusColor(platform.status)}`}>
                {getStatusIcon(platform.status)}
                <span className="font-medium">{platform.status}</span>
              </div>
            </div>
          </div>

          <Button
            onClick={() => setShowAccountDialog(true)}
            variant="outline"
            className="bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white"
          >
            {t("platform.header.accountSettings")}
          </Button>
        </header>

        <main className="flex-1 p-8">{renderActiveSection()}</main>
      </div>

      {/* Dialog Setări Platformă */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="bg-slate-900 text-white border-slate-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{t("platform.settings.title")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            <div>
              <Label htmlFor="domain" className="text-slate-300">
                {t("platform.settings.domain")}
              </Label>
              <Input
                id="domain"
                value={editedPlatform?.domain_name || ""}
                onChange={(e) => setEditedPlatform((prev) => (prev ? { ...prev, domain_name: e.target.value } : null))}
                className="bg-slate-800 border-slate-700 text-white mt-2"
                placeholder={t("platform.settings.domainPlaceholder")}
              />
              <p className="text-slate-500 text-sm mt-1">{t("platform.settings.domainIdRegeneration")}</p>
            </div>

            <div>
              <Label htmlFor="language" className="text-slate-300">
                {t("platform.settings.language")}
              </Label>
              <Select
                value={editedPlatform?.language || "ro"}
                onValueChange={(value) => {
                  setEditedPlatform((prev) => (prev ? { ...prev, language: value } : null))
                  i18n.changeLanguage(value)
                }}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 max-h-[300px]">
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code} className="text-white hover:bg-slate-800">
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-slate-500 text-sm mt-1">{t("platform.settings.languageDescription")}</p>
            </div>

            <div>
              <Label className="text-slate-300">{t("platform.settings.logo")}</Label>
              <div className="mt-2 p-4 border border-slate-700 rounded-lg bg-slate-800/50">
                {!platform?.white_label_active && (
                  <div className="mb-4 p-3 bg-yellow-900/20 border border-yellow-700/50 rounded-lg flex items-center gap-2">
                    <Crown className="w-5 h-5 text-yellow-500" />
                    <span className="text-yellow-200 text-sm">{t("platform.settings.premiumFeature")}</span>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 bg-slate-700 rounded-lg flex items-center justify-center overflow-hidden">
                    {logoPreview || editedPlatform?.logo_url ? (
                      <img
                        src={logoPreview || editedPlatform?.logo_url || ""}
                        alt="Logo preview"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-slate-500 text-xs text-center px-2">{t("platform.settings.noLogo")}</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="file"
                      id="logo-input"
                      accept="image/png,image/jpeg,image/jpg,image/svg+xml"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleLogoButtonClick}
                      className="w-full bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
                      disabled={uploadingLogo}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {logoFile ? t("platform.settings.changeLogo") : t("platform.settings.selectLogo")}
                    </Button>
                    {logoFile && (
                      <p className="text-xs text-slate-400">
                        {t("platform.settings.selectedFile")}: {logoFile.name}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">{t("platform.settings.specifications")}</p>
                    <p className="text-xs text-slate-600">{t("platform.settings.maxFileSize")}</p>
                    <p className="text-xs text-slate-600">{t("platform.settings.recommendedDimensions")}</p>
                    <p className="text-xs text-slate-600">{t("platform.settings.squareFormat")}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-800">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSettingsDialog(false)
                  setEditedPlatform(platform)
                  setLogoFile(null)
                  setLogoPreview(null)
                }}
                className="flex-1 bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
              >
                {t("common.cancel")}
              </Button>
              <Button onClick={handleSaveSettings} disabled={isSaving} className="flex-1 bg-blue-600 hover:bg-blue-700">
                {isSaving ? t("common.saving") : t("common.save")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog White Label Premium */}
      <Dialog open={showPremiumModal} onOpenChange={setShowPremiumModal}>
        <DialogContent className="bg-slate-900 text-white border-slate-800 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Crown className="w-6 h-6 text-yellow-500" />
              {t("platform.premium.title")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <p className="text-slate-300">{t("platform.premium.description")}</p>

            <div className="space-y-3 bg-slate-800/50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <span className="text-white">{t("platform.premium.benefit1")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <span className="text-white">{t("platform.premium.benefit2")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <span className="text-white">{t("platform.premium.benefit3")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <span className="text-white">{t("platform.premium.benefit4")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <span className="text-white">{t("platform.premium.benefit5")}</span>
              </div>
            </div>

            <Button
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-semibold"
              onClick={() => setShowPremiumModal(false)}
            >
              {t("platform.premium.contactSupport")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Setări Cont */}
      <Dialog open={showAccountDialog} onOpenChange={setShowAccountDialog}>
        <DialogContent className="bg-slate-900 text-white border-slate-800">
          <DialogHeader>
            <DialogTitle>{t("platform.header.accountSettings")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-slate-400">{t("platform.comingSoon", "Această secțiune este în dezvoltare.")}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
