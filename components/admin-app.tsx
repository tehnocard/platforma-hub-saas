"use client"

import { useState } from "react"
import { Users, UserPlus, Settings, FileText, Layout, Boxes, UsersRound, Plug, Package } from "lucide-react"
import { AdminDashboard } from "@/components/admin-dashboard"
import { BeneficiaryRegistrationForm } from "@/components/beneficiary-registration-form"
import { HubConfiguration } from "@/components/hub-configuration"
import { InvoicesSection } from "@/components/invoices-section"
import { PlatformsSection } from "@/components/platforms-section"
import { PlatformModulesSection } from "@/components/platform-modules-section"
import { PlatformClientsSection } from "@/components/platform-clients-section"
import { ModulesCatalogSection } from "@/components/modules-catalog-section"
import { ModulesApiSection } from "@/components/modules-api-section"
import { ModulesProductsSection } from "@/components/modules-products-section"
import { useTranslation } from "react-i18next"

type Section =
  | "beneficiaries"
  | "new-registration"
  | "hub-config"
  | "invoices"
  | "platforms"
  | "platform-modules"
  | "platform-clients"
  | "modules-catalog"
  | "modules-api"
  | "modules-products"

export function AdminApp() {
  const { t } = useTranslation()
  const [currentSection, setCurrentSection] = useState<Section>("beneficiaries")

  const menuItems = [
    { id: "beneficiaries" as Section, label: t("admin.beneficiaries"), icon: Users },
    { id: "new-registration" as Section, label: t("admin.newRegistration"), icon: UserPlus },
    { id: "platforms" as Section, label: t("admin.platforms.title"), icon: Layout },
    { id: "platform-modules" as Section, label: t("admin.platformModules.title"), icon: Boxes },
    { id: "platform-clients" as Section, label: t("admin.platformClients.title"), icon: UsersRound },
    { id: "modules-catalog" as Section, label: t("admin.modulesCatalog.title"), icon: Boxes },
    { id: "modules-api" as Section, label: t("admin.modulesApi.title"), icon: Plug },
    { id: "modules-products" as Section, label: t("admin.modulesProducts.title"), icon: Package },
    // End catalogs
    { id: "hub-config" as Section, label: t("admin.hubConfig"), icon: Settings },
    { id: "invoices" as Section, label: t("admin.invoices"), icon: FileText },
  ]

  const renderContent = () => {
    switch (currentSection) {
      case "beneficiaries":
        return <AdminDashboard />
      case "new-registration":
        return (
          <div className="p-6">
            <div className="mx-auto max-w-2xl">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-white">{t("admin.newRegistration")}</h1>
                <p className="text-slate-400 mt-2">{t("admin.newRegistrationSubtitle")}</p>
              </div>
              <BeneficiaryRegistrationForm />
            </div>
          </div>
        )
      case "platforms":
        return <PlatformsSection />
      case "platform-modules":
        return <PlatformModulesSection />
      case "platform-clients":
        return <PlatformClientsSection />
      case "modules-catalog":
        return <ModulesCatalogSection />
      case "modules-api":
        return <ModulesApiSection />
      case "modules-products":
        return <ModulesProductsSection />
      case "hub-config":
        return <HubConfiguration />
      case "invoices":
        return <InvoicesSection />
      default:
        return <AdminDashboard />
    }
  }

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white">{t("admin.title")}</h2>
          <p className="text-sm text-slate-400 mt-1">{t("admin.subtitle")}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = currentSection === item.id
            const showSeparator = index === 5
            return (
              <div key={item.id}>
                {showSeparator && (
                  <div className="py-2 px-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">{t("admin.catalogs")}</p>
                  </div>
                )}
                <button
                  onClick={() => setCurrentSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </div>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <p className="text-xs text-slate-500 text-center">{t("admin.version")}</p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">{renderContent()}</main>
    </div>
  )
}
