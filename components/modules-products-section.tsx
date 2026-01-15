"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Plus, Pencil, Trash2, Save, X, Package, Calendar } from "lucide-react"
import { useTranslation } from "react-i18next"

interface ModuleProduct {
  id: string
  product_module_key: string
  display_name: string
  description: string
  created_at: string
  expire_at: string | null
}

export function ModulesProductsSection() {
  const { t } = useTranslation()
  const [products, setProducts] = useState<ModuleProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingProduct, setEditingProduct] = useState<ModuleProduct | null>(null)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [trialDays, setTrialDays] = useState(30)

  const [newProduct, setNewProduct] = useState({
    product_module_key: "",
    display_name: "",
    description: "",
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from("modules_products")
        .select("*")
        .order("created_at", { ascending: false })

      if (fetchError) throw fetchError

      setProducts(data || [])
    } catch (err) {
      console.error("Error fetching products:", err)
      setError(err instanceof Error ? err.message : "Error loading products")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleAddProduct = async () => {
    if (!newProduct.product_module_key || !newProduct.display_name) return

    try {
      const expireDate = new Date()
      expireDate.setDate(expireDate.getDate() + trialDays)

      const { error: insertError } = await supabase.from("modules_products").insert({
        product_module_key: newProduct.product_module_key,
        display_name: newProduct.display_name,
        description: newProduct.description,
        expire_at: expireDate.toISOString(),
      })

      if (insertError) throw insertError

      setNewProduct({ product_module_key: "", display_name: "", description: "" })
      setIsAddingNew(false)
      fetchProducts()
    } catch (err) {
      console.error("Error adding product:", err)
      setError(err instanceof Error ? err.message : "Error adding product")
    }
  }

  const handleUpdateProduct = async () => {
    if (!editingProduct) return

    try {
      const { error: updateError } = await supabase
        .from("modules_products")
        .update({
          product_module_key: editingProduct.product_module_key,
          display_name: editingProduct.display_name,
          description: editingProduct.description,
          expire_at: editingProduct.expire_at,
        })
        .eq("id", editingProduct.id)

      if (updateError) throw updateError

      setEditingProduct(null)
      fetchProducts()
    } catch (err) {
      console.error("Error updating product:", err)
      setError(err instanceof Error ? err.message : "Error updating product")
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (!confirm(t("admin.modulesProducts.confirmDelete"))) return

    try {
      const { error: deleteError } = await supabase.from("modules_products").delete().eq("id", id)

      if (deleteError) throw deleteError

      fetchProducts()
    } catch (err) {
      console.error("Error deleting product:", err)
      setError(err instanceof Error ? err.message : "Error deleting product")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2 text-slate-400">{t("admin.modulesProducts.loading")}</span>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{t("admin.modulesProducts.title")}</h1>
          <p className="text-slate-400 mt-1">{t("admin.modulesProducts.subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchProducts}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("admin.dashboard.refresh")}
          </Button>
          <Button onClick={() => setIsAddingNew(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t("admin.modulesProducts.addProduct")}
          </Button>
        </div>
      </div>

      {error && (
        <Card className="bg-red-900/20 border-red-800">
          <CardContent className="p-4 text-red-400">{error}</CardContent>
        </Card>
      )}

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-white flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {t("admin.modulesProducts.trialSettings")}
          </CardTitle>
          <CardDescription className="text-slate-400">{t("admin.modulesProducts.trialSettingsDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Label className="text-slate-300">{t("admin.modulesProducts.trialDays")}</Label>
            <Input
              type="number"
              value={trialDays}
              onChange={(e) => setTrialDays(Number.parseInt(e.target.value) || 30)}
              className="w-24 bg-slate-800 border-slate-700 text-white"
              min={1}
              max={365}
            />
            <span className="text-slate-400">{t("admin.modulesProducts.days")}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Package className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{products.length}</p>
                <p className="text-sm text-slate-400">{t("admin.modulesProducts.totalProducts")}</p>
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
                <p className="text-sm text-slate-400">{t("admin.modulesProducts.trialPeriod")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isAddingNew && (
        <Card className="bg-slate-900 border-slate-800 border-blue-500/50">
          <CardHeader>
            <CardTitle className="text-white">{t("admin.modulesProducts.addNewProduct")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300">{t("admin.modulesProducts.productKey")}</Label>
                <Input
                  value={newProduct.product_module_key}
                  onChange={(e) => setNewProduct({ ...newProduct, product_module_key: e.target.value })}
                  placeholder="ex: digital_products"
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">{t("admin.modulesProducts.displayName")}</Label>
                <Input
                  value={newProduct.display_name}
                  onChange={(e) => setNewProduct({ ...newProduct, display_name: e.target.value })}
                  placeholder="ex: Digital Products"
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
            </div>
            <div>
              <Label className="text-slate-300">{t("admin.modulesProducts.description")}</Label>
              <Textarea
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                placeholder={t("admin.modulesProducts.descriptionPlaceholder")}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setIsAddingNew(false)}>
                <X className="h-4 w-4 mr-2" />
                {t("common.cancel")}
              </Button>
              <Button onClick={handleAddProduct}>
                <Save className="h-4 w-4 mr-2" />
                {t("common.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">{t("admin.modulesProducts.productsList")}</CardTitle>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <p className="text-slate-400 text-center py-8">{t("admin.modulesProducts.noProducts")}</p>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700"
                >
                  {editingProduct?.id === product.id ? (
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          value={editingProduct.product_module_key}
                          onChange={(e) => setEditingProduct({ ...editingProduct, product_module_key: e.target.value })}
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                        <Input
                          value={editingProduct.display_name}
                          onChange={(e) => setEditingProduct({ ...editingProduct, display_name: e.target.value })}
                          className="bg-slate-700 border-slate-600 text-white"
                        />
                      </div>
                      <Textarea
                        value={editingProduct.description}
                        onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="sm" onClick={() => setEditingProduct(null)}>
                          <X className="h-4 w-4" />
                        </Button>
                        <Button size="sm" onClick={handleUpdateProduct}>
                          <Save className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-white font-medium">{product.display_name}</h3>
                          <Badge variant="outline" className="text-slate-400 border-slate-600">
                            {product.product_module_key}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-400 mt-1">{product.description}</p>
                        {product.expire_at && (
                          <p className="text-xs text-slate-500 mt-1">
                            Trial: {new Date(product.expire_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingProduct(product)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(product.id)}>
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
