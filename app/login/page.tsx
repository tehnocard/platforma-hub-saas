"use client"

import type React from "react"

import { useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Chrome, Apple, Github, Mail, Loader2 } from "lucide-react"
import Link from "next/link"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [error, setError] = useState("")

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const handleOAuthLogin = async (provider: "google" | "apple" | "github") => {
    setLoading(true)
    setError("")

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!email) {
      setError("Vă rugăm introduceți adresa de email")
      setLoading(false)
      return
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
    } else {
      setMagicLinkSent(true)
    }

    setLoading(false)
  }

  if (magicLinkSent) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="bg-slate-900 rounded-lg border border-slate-800 p-8">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Verifică-ți email-ul</h2>
            <p className="text-slate-400">
              Am trimis un link de autentificare la <span className="text-white font-medium">{email}</span>
            </p>
            <p className="text-slate-500 text-sm mt-4">
              Nu ai primit email-ul? Verifică folderul de spam sau{" "}
              <button onClick={() => setMagicLinkSent(false)} className="text-blue-400 hover:text-blue-300 underline">
                încearcă din nou
              </button>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">H</span>
            </div>
            <span className="text-white text-xl font-semibold">Hub SaaS</span>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">Bine ai revenit</h1>
            <p className="text-slate-400 mt-2">Autentifică-te pentru a accesa platforma</p>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg">{error}</div>
          )}

          {/* OAuth Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => handleOAuthLogin("google")}
              disabled={loading}
              variant="outline"
              className="w-full bg-slate-900 border-slate-700 text-white hover:bg-slate-800 h-12"
            >
              <Chrome className="w-5 h-5 mr-3" />
              Continuă cu Google
            </Button>

            <Button
              onClick={() => handleOAuthLogin("apple")}
              disabled={loading}
              variant="outline"
              className="w-full bg-slate-900 border-slate-700 text-white hover:bg-slate-800 h-12"
            >
              <Apple className="w-5 h-5 mr-3" />
              Continuă cu Apple
            </Button>

            <Button
              onClick={() => handleOAuthLogin("github")}
              disabled={loading}
              variant="outline"
              className="w-full bg-slate-900 border-slate-700 text-white hover:bg-slate-800 h-12"
            >
              <Github className="w-5 h-5 mr-3" />
              Continuă cu GitHub
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-950 text-slate-500">sau continuă cu email</span>
            </div>
          </div>

          {/* Magic Link Form */}
          <form onSubmit={handleMagicLink} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300">
                Adresă de email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nume@exemplu.com"
                className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 h-12"
                disabled={loading}
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12">
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Se procesează...
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5 mr-2" />
                  Trimite link de autentificare
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-slate-500 text-sm">
            Nu ai un cont?{" "}
            <Link href="/register" className="text-blue-400 hover:text-blue-300">
              Înregistrează-te
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Image/Branding */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-blue-600 to-purple-700 items-center justify-center p-12">
        <div className="text-center text-white max-w-lg">
          <h2 className="text-4xl font-bold mb-4">Hub SaaS Factory</h2>
          <p className="text-xl text-blue-100 mb-8">Platformă completă pentru gestionarea business-ului tău</p>
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-semibold mb-1">Multi-tenant</h3>
              <p className="text-sm text-blue-200">Gestionează mai multe platforme</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-semibold mb-1">White Label</h3>
              <p className="text-sm text-blue-200">Branding personalizat</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-semibold mb-1">Module Flexibile</h3>
              <p className="text-sm text-blue-200">Activează ce ai nevoie</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-semibold mb-1">Multi-limbă</h3>
              <p className="text-sm text-blue-200">24+ limbi suportate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
