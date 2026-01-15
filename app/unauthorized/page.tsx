import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShieldAlert } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto w-16 h-16 bg-red-600/10 rounded-full flex items-center justify-center mb-4">
          <ShieldAlert className="h-8 w-8 text-red-500" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Acces neautorizat</h1>
        <p className="text-slate-400 mb-6">Nu aveti permisiunea de a accesa aceasta pagina.</p>
        <Link href="/register">
          <Button className="bg-blue-600 hover:bg-blue-700">Inapoi la inregistrare</Button>
        </Link>
      </div>
    </div>
  )
}
