"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText } from "lucide-react"

export function InvoicesSection() {
  return (
    <div className="p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Facturi</h1>
          <p className="text-slate-400 mt-2">Gestionează facturile și plățile</p>
        </div>

        {/* Placeholder Card */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <FileText className="h-5 w-5 text-blue-500" />
              Secțiune în dezvoltare
            </CardTitle>
            <CardDescription className="text-slate-400">
              Această funcționalitate va fi disponibilă în curând
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-slate-300">
              Aici vei putea vizualiza și gestiona toate facturile emise și plățile primite.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
