"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Building2, Plus, Trash2, Check, X, Edit, Upload, Loader2, AlertCircle } from "lucide-react"
import { detectSwiftFromIban } from "@/lib/swift-detector"

interface BankAccount {
  id: string
  bankName: string
  ibans: IbanEntry[]
}

interface IbanEntry {
  id: string
  iban: string
  currency: string
  swift: string
}

interface MasterConfig {
  id?: number
  companyName: string
  logoUrl: string
  cui: string
  regCom: string
  address: string
  phone: string
  email: string
  numeDomeniu: string
  bankAccounts: BankAccount[]
}

const CURRENCIES = ["RON", "EUR", "USD", "GBP"]

export function HubConfiguration() {
  const [config, setConfig] = useState<MasterConfig>({
    companyName: "",
    logoUrl: "",
    cui: "",
    regCom: "",
    address: "",
    phone: "",
    email: "",
    numeDomeniu: "",
    bankAccounts: [],
  })

  const [isEditMode, setIsEditMode] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [originalConfig, setOriginalConfig] = useState<MasterConfig | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>("")

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadConfig()
  }, [])

  const loadConfig = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase.from("hub_master_config").select("*").single()

      if (error && error.code !== "PGRST116") {
        throw error
      }

      if (data) {
        let parsedBankAccounts: BankAccount[] = []

        if (data.bank_accounts) {
          try {
            const parsed = typeof data.bank_accounts === "string" ? JSON.parse(data.bank_accounts) : data.bank_accounts
            parsedBankAccounts = Array.isArray(parsed) ? parsed : []
          } catch (e) {
            console.error("Error parsing bank_accounts:", e)
            parsedBankAccounts = []
          }
        }

        const configData: MasterConfig = {
          id: data.id,
          companyName: data.company_name || "",
          logoUrl: data.logo_url || "",
          cui: data.cui || "",
          regCom: data.reg_com || "",
          address: data.address || "",
          phone: data.phone || "",
          email: data.email || "",
          numeDomeniu: data.nume_domeniu || "",
          bankAccounts: parsedBankAccounts.map((bank: any) => ({
            id: bank.id || `bank-${Date.now()}`,
            bankName: bank.bankName || "",
            ibans: Array.isArray(bank.ibans)
              ? bank.ibans.map((iban: any) => ({
                  id: iban.id || `iban-${Date.now()}`,
                  iban: iban.iban || "",
                  currency: iban.currency || "RON",
                  swift: iban.swift || "",
                }))
              : [],
          })),
        }
        setConfig(configData)
        setOriginalConfig(configData)
        setLogoPreview(data.logo_url || "")
      } else {
        const emptyConfig: MasterConfig = {
          companyName: "",
          logoUrl: "",
          cui: "",
          regCom: "",
          address: "",
          phone: "",
          email: "",
          numeDomeniu: "",
          bankAccounts: [],
        }
        setConfig(emptyConfig)
        setOriginalConfig(emptyConfig)
        setIsEditMode(true)
      }
    } catch (err: any) {
      console.error("Error loading config:", err)
      setError(err.message || "Eroare la incarcarea configuratiei")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    setError(null)

    try {
      let finalLogoUrl = config.logoUrl

      if (logoFile) {
        const fileName = `logo-${Date.now()}.${logoFile.name.split(".").pop()}`
        const { data: uploadData, error: uploadError } = await supabase.storage.from("logos").upload(fileName, logoFile)

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage.from("logos").getPublicUrl(fileName)
        finalLogoUrl = urlData.publicUrl
      }

      const configToSave = {
        company_name: config.companyName,
        logo_url: finalLogoUrl,
        cui: config.cui,
        reg_com: config.regCom,
        address: config.address,
        phone: config.phone,
        email: config.email,
        nume_domeniu: config.numeDomeniu,
        bank_accounts: JSON.stringify(config.bankAccounts || []),
        is_active: true,
      }

      if (config.id) {
        const { error } = await supabase.from("hub_master_config").update(configToSave).eq("id", config.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("hub_master_config").insert([configToSave])
        if (error) throw error
      }

      await loadConfig()
      setIsEditMode(false)
      setLogoFile(null)
    } catch (err: any) {
      console.error("Error saving config:", err)
      setError(err.message || "Eroare la salvarea configuratiei")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (originalConfig) {
      setConfig(originalConfig)
      setLogoPreview(originalConfig.logoUrl || "")
    }
    setIsEditMode(false)
    setLogoFile(null)
    setError(null)
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setLogoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const addBankAccount = () => {
    const newBank: BankAccount = {
      id: `bank-${Date.now()}`,
      bankName: "",
      ibans: [{ id: `iban-${Date.now()}`, iban: "", currency: "RON", swift: "" }],
    }
    setConfig({
      ...config,
      bankAccounts: [...(config.bankAccounts || []), newBank],
    })
  }

  const removeBankAccount = (bankId: string) => {
    setConfig({
      ...config,
      bankAccounts: (config.bankAccounts || []).filter((b) => b.id !== bankId),
    })
  }

  const updateBankName = (bankId: string, name: string) => {
    setConfig({
      ...config,
      bankAccounts: (config.bankAccounts || []).map((b) => (b.id === bankId ? { ...b, bankName: name } : b)),
    })
  }

  const addIban = (bankId: string) => {
    setConfig({
      ...config,
      bankAccounts: (config.bankAccounts || []).map((b) =>
        b.id === bankId
          ? {
              ...b,
              ibans: [...b.ibans, { id: `iban-${Date.now()}`, iban: "", currency: "RON", swift: "" }],
            }
          : b,
      ),
    })
  }

  const removeIban = (bankId: string, ibanId: string) => {
    setConfig({
      ...config,
      bankAccounts: (config.bankAccounts || []).map((b) =>
        b.id === bankId ? { ...b, ibans: b.ibans.filter((i) => i.id !== ibanId) } : b,
      ),
    })
  }

  const updateIban = (bankId: string, ibanId: string, field: keyof IbanEntry, value: string) => {
    setConfig({
      ...config,
      bankAccounts: (config.bankAccounts || []).map((b) =>
        b.id === bankId
          ? {
              ...b,
              ibans: b.ibans.map((i) => {
                if (i.id === ibanId) {
                  const updated = { ...i, [field]: value }
                  if (field === "iban" && value) {
                    updated.swift = detectSwiftFromIban(value)
                  }
                  return updated
                }
                return i
              }),
            }
          : b,
      ),
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Configurare Hub Master</h1>
          <p className="text-slate-400 mt-2">Date companie si conturi bancare</p>
        </div>
        <div className="flex gap-2">
          {isEditMode ? (
            <>
              <Button
                onClick={handleCancel}
                variant="outline"
                className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
                disabled={isSaving}
              >
                <X className="mr-2 h-4 w-4" />
                Anuleaza
              </Button>
              <Button onClick={handleSave} className="bg-blue-600 text-white hover:bg-blue-700" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                Salveaza
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditMode(true)} className="bg-blue-600 text-white hover:bg-blue-700">
              <Edit className="mr-2 h-4 w-4" />
              Editeaza
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 mt-0.5" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Building2 className="h-5 w-5 text-blue-500" />
            Date Companie
          </CardTitle>
          <CardDescription className="text-slate-400">Informatii despre compania master</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-slate-300">Logo Companie</Label>
            {logoPreview && (
              <div className="mt-2 mb-4">
                <img
                  src={logoPreview || "/placeholder.svg"}
                  alt="Logo preview"
                  className="h-24 object-contain bg-white p-2 rounded"
                />
              </div>
            )}
            {isEditMode && (
              <div className="flex items-center gap-2 mt-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="bg-slate-800 border-slate-700 text-white"
                />
                <Upload className="h-5 w-5 text-slate-400" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-slate-300">Denumire Companie</Label>
              <Input
                value={config.companyName}
                onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                disabled={!isEditMode}
                className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
              />
            </div>
            <div>
              <Label className="text-slate-300">CUI</Label>
              <Input
                value={config.cui}
                onChange={(e) => setConfig({ ...config, cui: e.target.value })}
                disabled={!isEditMode}
                className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
              />
            </div>
            <div>
              <Label className="text-slate-300">Reg. Com.</Label>
              <Input
                value={config.regCom}
                onChange={(e) => setConfig({ ...config, regCom: e.target.value })}
                disabled={!isEditMode}
                className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
              />
            </div>
            <div>
              <Label className="text-slate-300">Telefon</Label>
              <Input
                value={config.phone}
                onChange={(e) => setConfig({ ...config, phone: e.target.value })}
                disabled={!isEditMode}
                className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
              />
            </div>
          </div>

          <div>
            <Label className="text-slate-300">Nume Domeniu</Label>
            <Input
              type="text"
              value={config.numeDomeniu}
              onChange={(e) => setConfig({ ...config, numeDomeniu: e.target.value })}
              disabled={!isEditMode}
              placeholder="exemplu: hub-saas.com"
              className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
            />
          </div>

          <div>
            <Label className="text-slate-300">Email</Label>
            <Input
              type="email"
              value={config.email}
              onChange={(e) => setConfig({ ...config, email: e.target.value })}
              disabled={!isEditMode}
              className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
            />
          </div>

          <div>
            <Label className="text-slate-300">Adresa</Label>
            <Textarea
              value={config.address}
              onChange={(e) => setConfig({ ...config, address: e.target.value })}
              disabled={!isEditMode}
              className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white">Conturi Bancare</CardTitle>
              <CardDescription className="text-slate-400">Gestioneaza bancile si IBAN-urile asociate</CardDescription>
            </div>
            {isEditMode && (
              <Button onClick={addBankAccount} size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Adauga Banca
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {!config.bankAccounts || config.bankAccounts.length === 0 ? (
            <p className="text-center text-slate-400 py-8">Nu exista conturi bancare configurate</p>
          ) : (
            config.bankAccounts.map((bank) => (
              <div key={bank.id} className="border border-slate-700 rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <Input
                    value={bank.bankName}
                    onChange={(e) => updateBankName(bank.id, e.target.value)}
                    placeholder="Nume Banca"
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-70 max-w-md"
                  />
                  {isEditMode && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => addIban(bank.id)}
                        size="sm"
                        variant="outline"
                        className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adauga IBAN
                      </Button>
                      <Button
                        onClick={() => removeBankAccount(bank.id)}
                        size="sm"
                        variant="outline"
                        className="bg-red-900/20 text-red-400 border-red-800 hover:bg-red-900/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {bank.ibans.map((iban) => (
                    <div
                      key={iban.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end bg-slate-800/50 p-3 rounded"
                    >
                      <div className="md:col-span-5">
                        <Label className="text-xs text-slate-400">IBAN</Label>
                        <Input
                          value={iban.iban}
                          onChange={(e) => updateIban(bank.id, iban.id, "iban", e.target.value.toUpperCase())}
                          placeholder="RO49AAAA1B31007593840000"
                          disabled={!isEditMode}
                          className="bg-slate-800 border-slate-700 text-white disabled:opacity-70 font-mono text-sm"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-xs text-slate-400">Valuta</Label>
                        {isEditMode ? (
                          <select
                            value={iban.currency}
                            onChange={(e) => updateIban(bank.id, iban.id, "currency", e.target.value)}
                            className="w-full h-10 px-3 rounded-md bg-slate-800 border border-slate-700 text-white"
                          >
                            {CURRENCIES.map((curr) => (
                              <option key={curr} value={curr}>
                                {curr}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <Input
                            value={iban.currency}
                            disabled
                            className="bg-slate-800 border-slate-700 text-white disabled:opacity-70"
                          />
                        )}
                      </div>
                      <div className="md:col-span-4">
                        <Label className="text-xs text-slate-400">SWIFT</Label>
                        <Input
                          value={iban.swift}
                          disabled
                          className="bg-slate-700 border-slate-600 text-slate-300 disabled:opacity-100 font-mono text-sm"
                          placeholder="Detectat automat"
                        />
                      </div>
                      {isEditMode && (
                        <div className="md:col-span-1">
                          <Button
                            onClick={() => removeIban(bank.id, iban.id)}
                            size="sm"
                            variant="outline"
                            className="w-full bg-red-900/20 text-red-400 border-red-800 hover:bg-red-900/30"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
