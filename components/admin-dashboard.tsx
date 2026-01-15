"use client"

import { useEffect, useState } from "react"
import { createClient } from "@supabase/supabase-js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, RefreshCw, Users, X } from "lucide-react"
import { useTranslation } from "react-i18next"

interface Beneficiary {
  id: number
  created_at: string
  first_name: string
  last_name: string
  email: string
  whatsapp: string
  country: string
  language: string
  beneficiary_id: string
  company_id_prefix: string
  beneficiary_number: number
  platform_url: string | null
  data_expirare: string | null
  status: "activ" | "asteptare" | "renunta"
}

export function AdminDashboard() {
  const { t } = useTranslation()
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
  const [editedBeneficiary, setEditedBeneficiary] = useState<Beneficiary | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  const fetchBeneficiaries = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
      const supabase = createClient(supabaseUrl, supabaseKey)

      const { data, error } = await supabase.from("beneficiaries").select("*").order("created_at", { ascending: false })

      if (error) {
        throw error
      }

      setBeneficiaries(data || [])
    } catch (err: any) {
      console.error("Error fetching beneficiaries:", err)
      setError(err.message || "Failed to fetch beneficiaries")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBeneficiaries()
  }, [])

  const handleRowClick = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary)
    setEditedBeneficiary({ ...beneficiary })
    setIsEditMode(false)
    setIsEditDialogOpen(true)
  }

  const handleInputChange = (field: keyof Beneficiary, value: string) => {
    if (!editedBeneficiary) return

    setEditedBeneficiary({
      ...editedBeneficiary,
      [field]: value,
    })
  }

  const handleClose = () => {
    if (JSON.stringify(selectedBeneficiary) !== JSON.stringify(editedBeneficiary)) {
      setIsConfirmDialogOpen(true)
    } else {
      setIsEditDialogOpen(false)
      setSelectedBeneficiary(null)
      setEditedBeneficiary(null)
      setIsEditMode(false)
    }
  }

  const handleSave = async () => {
    if (!editedBeneficiary) return

    if (!editedBeneficiary.first_name || !editedBeneficiary.last_name || !editedBeneficiary.email) {
      alert(t("admin.dashboard.requiredFieldsError"))
      return
    }

    setIsSaving(true)

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
      const supabase = createClient(supabaseUrl, supabaseKey)

      const { error } = await supabase
        .from("beneficiaries")
        .update({
          first_name: editedBeneficiary.first_name.trim(),
          last_name: editedBeneficiary.last_name.trim(),
          email: editedBeneficiary.email.trim(),
          whatsapp: editedBeneficiary.whatsapp?.trim() || "",
          country: editedBeneficiary.country,
          language: editedBeneficiary.language,
          data_expirare: editedBeneficiary.data_expirare,
          status: editedBeneficiary.status,
        })
        .eq("id", editedBeneficiary.id)

      if (error) throw error

      await fetchBeneficiaries()
      setIsEditDialogOpen(false)
      setIsConfirmDialogOpen(false)
      setSelectedBeneficiary(null)
      setEditedBeneficiary(null)
      setIsEditMode(false)
    } catch (err: any) {
      console.error("Error updating beneficiary:", err)
      alert(t("admin.dashboard.saveError") + " " + err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDiscard = () => {
    setIsConfirmDialogOpen(false)
    setIsEditDialogOpen(false)
    setSelectedBeneficiary(null)
    setEditedBeneficiary(null)
    setIsEditMode(false)
  }

  const getStatusBadge = (status: string) => {
    if (status === "activ") {
      return <Badge className="bg-green-500 hover:bg-green-600 text-white">{t("Activ")}</Badge>
    } else if (status === "asteptare") {
      return <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white">{t("Asteptare")}</Badge>
    } else if (status === "renunta") {
      return <Badge className="bg-gray-500 hover:bg-gray-600 text-white">{t("Renunta")}</Badge>
    }
    return <Badge className="bg-gray-500 hover:bg-gray-600 text-white">{status}</Badge>
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString("ro-RO", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ro-RO", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getLanguageName = (code: string) => {
    const languages: Record<string, string> = {
      ro: "Română",
      en: "English",
      it: "Italiano",
      fr: "Français",
      de: "Deutsch",
      es: "Español",
      pt: "Português",
      nl: "Nederlands",
      pl: "Polski",
    }
    return languages[code] || code.toUpperCase()
  }

  return (
    <div className="p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{t("admin.dashboard.title")}</h1>
            <p className="text-slate-400 mt-2">{t("admin.dashboard.subtitle")}</p>
          </div>
          <Button
            onClick={fetchBeneficiaries}
            variant="outline"
            className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("admin.dashboard.refresh")}
          </Button>
        </div>

        {/* Stats Card - Updated to totalBeneficiaries */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Users className="h-5 w-5 text-blue-500" />
              {t("admin.dashboard.totalBeneficiaries")}
            </CardTitle>
            <CardDescription className="text-slate-400">{t("admin.dashboard.totalBeneficiariesDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-white">{beneficiaries.length}</div>
          </CardContent>
        </Card>

        {/* Beneficiaries Table - Updated from clientsList to beneficiariesList */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">{t("admin.dashboard.beneficiariesList")}</CardTitle>
            <CardDescription className="text-slate-400">{t("admin.dashboard.beneficiariesListDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-400 mb-4">{error}</p>
                <Button
                  onClick={fetchBeneficiaries}
                  variant="outline"
                  className="bg-slate-800 text-white border-slate-700"
                >
                  {t("admin.dashboard.tryAgain")}
                </Button>
              </div>
            ) : beneficiaries.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400">{t("admin.dashboard.noBeneficiaries")}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-800 hover:bg-slate-800/50">
                      <TableHead className="text-slate-300">{t("admin.dashboard.beneficiaryId")}</TableHead>
                      <TableHead className="text-slate-300">{t("admin.dashboard.name")}</TableHead>
                      <TableHead className="text-slate-300">{t("admin.dashboard.email")}</TableHead>
                      <TableHead className="text-slate-300">{t("Status")}</TableHead>
                      <TableHead className="text-slate-300">{t("Data expirarii")}</TableHead>
                      <TableHead className="text-slate-300">{t("admin.dashboard.whatsapp")}</TableHead>
                      <TableHead className="text-slate-300">{t("admin.dashboard.country")}</TableHead>
                      <TableHead className="text-slate-300">{t("admin.dashboard.language")}</TableHead>
                      <TableHead className="text-slate-300">{t("admin.dashboard.registrationDate")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {beneficiaries.map((beneficiary) => (
                      <TableRow
                        key={beneficiary.id}
                        className="border-slate-800 hover:bg-slate-800/70 cursor-pointer transition-colors"
                        onClick={() => handleRowClick(beneficiary)}
                      >
                        <TableCell className="font-mono text-blue-400 font-semibold">
                          {beneficiary.beneficiary_id}
                        </TableCell>
                        <TableCell className="text-slate-300">
                          {beneficiary.first_name} {beneficiary.last_name}
                        </TableCell>
                        <TableCell className="text-slate-300">{beneficiary.email}</TableCell>
                        <TableCell>{getStatusBadge(beneficiary.status)}</TableCell>
                        <TableCell className="text-slate-300">{formatDate(beneficiary.data_expirare)}</TableCell>
                        <TableCell className="text-slate-300 font-mono">{beneficiary.whatsapp}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-slate-800 text-slate-300 border-slate-700">
                            {beneficiary.country}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-slate-800 text-slate-300 border-slate-700">
                            {getLanguageName(beneficiary.language)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-400 text-sm">
                          {formatDateTime(beneficiary.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-[70vw] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl text-white">
              {isEditMode ? t("admin.dashboard.editBeneficiary") : t("admin.dashboard.viewBeneficiary")}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {isEditMode
                ? `${t("admin.dashboard.editDesc")} ${editedBeneficiary?.beneficiary_id}`
                : `${t("admin.dashboard.viewDesc")} ${editedBeneficiary?.beneficiary_id}`}
            </DialogDescription>
          </DialogHeader>

          {editedBeneficiary && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="beneficiary_id" className="text-slate-300">
                    {t("admin.dashboard.beneficiaryId")} ({t("admin.dashboard.autoGenerated")})
                  </Label>
                  <Input
                    id="beneficiary_id"
                    value={editedBeneficiary.beneficiary_id}
                    disabled
                    className="bg-slate-800 border-slate-700 text-slate-400 font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="first_name" className="text-slate-300">
                    {t("admin.dashboard.firstName")} {t("admin.dashboard.required")}
                  </Label>
                  <Input
                    id="first_name"
                    value={editedBeneficiary.first_name}
                    onChange={(e) => handleInputChange("first_name", e.target.value)}
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-60"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name" className="text-slate-300">
                    {t("admin.dashboard.lastName")} {t("admin.dashboard.required")}
                  </Label>
                  <Input
                    id="last_name"
                    value={editedBeneficiary.last_name}
                    onChange={(e) => handleInputChange("last_name", e.target.value)}
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-60"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-300">
                    {t("admin.dashboard.email")} {t("admin.dashboard.required")}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={editedBeneficiary.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-60"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="whatsapp" className="text-slate-300">
                    {t("admin.dashboard.whatsapp")}
                  </Label>
                  <Input
                    id="whatsapp"
                    value={editedBeneficiary.whatsapp || ""}
                    onChange={(e) => handleInputChange("whatsapp", e.target.value)}
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white font-mono disabled:opacity-60"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status" className="text-slate-300">
                    {t("Status")}
                  </Label>
                  {isEditMode ? (
                    <Select
                      value={editedBeneficiary.status}
                      onValueChange={(value) => handleInputChange("status", value)}
                      disabled={!isEditMode}
                    >
                      <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="activ" className="text-white hover:bg-slate-700">
                          {t("Activ")}
                        </SelectItem>
                        <SelectItem value="asteptare" className="text-white hover:bg-slate-700">
                          {t("Asteptare")}
                        </SelectItem>
                        <SelectItem value="renunta" className="text-white hover:bg-slate-700">
                          {t("Renunta")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="p-2">{getStatusBadge(editedBeneficiary.status)}</div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="data_expirare" className="text-slate-300">
                    {t("Data expirarii")}
                  </Label>
                  <Input
                    id="data_expirare"
                    type="date"
                    value={editedBeneficiary.data_expirare || ""}
                    onChange={(e) => handleInputChange("data_expirare", e.target.value)}
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-60"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country" className="text-slate-300">
                    {t("admin.dashboard.country")}
                  </Label>
                  <Input
                    id="country"
                    value={editedBeneficiary.country}
                    onChange={(e) => handleInputChange("country", e.target.value)}
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-60"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language" className="text-slate-300">
                    {t("admin.dashboard.language")}
                  </Label>
                  <Input
                    id="language"
                    value={editedBeneficiary.language}
                    onChange={(e) => handleInputChange("language", e.target.value)}
                    disabled={!isEditMode}
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Buttons - Modifică / Salvează / Ieșire */}
              <div className="flex justify-end gap-4 pt-6 border-t border-slate-800">
                {!isEditMode ? (
                  <>
                    <Button
                      onClick={handleClose}
                      variant="outline"
                      className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
                    >
                      <X className="mr-2 h-4 w-4" />
                      {t("admin.dashboard.exit")}
                    </Button>
                    <Button onClick={() => setIsEditMode(true)} className="bg-blue-600 text-white hover:bg-blue-700">
                      {t("admin.dashboard.modify")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={handleClose}
                      variant="outline"
                      className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
                    >
                      {t("admin.dashboard.exit")}
                    </Button>
                    <Button
                      onClick={() => {
                        setEditedBeneficiary({ ...selectedBeneficiary! })
                        setIsEditMode(false)
                      }}
                      variant="outline"
                      className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
                    >
                      {t("admin.dashboard.cancel")}
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="bg-green-600 text-white hover:bg-green-700"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t("admin.dashboard.saving")}
                        </>
                      ) : (
                        t("admin.dashboard.save")
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Save Dialog */}
      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-white">{t("admin.dashboard.saveChanges")}</DialogTitle>
            <DialogDescription className="text-slate-400">{t("admin.dashboard.unsavedChanges")}</DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-4 pt-4">
            <Button
              onClick={handleDiscard}
              variant="outline"
              className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
            >
              {t("admin.dashboard.discard")}
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-blue-600 text-white hover:bg-blue-700">
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("admin.dashboard.saving")}
                </>
              ) : (
                t("admin.dashboard.saveConfirm")
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
