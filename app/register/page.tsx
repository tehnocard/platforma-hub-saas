"use client"

import type React from "react"

import { useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Chrome, Apple, Github, Mail, Loader2 } from "lucide-react"
import Link from "next/link"

const LANGUAGES = [
  { code: "ro", name: "Română (Romanian)", flag: "🇷🇴" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Español (Spanish)", flag: "🇪🇸" },
  { code: "fr", name: "Français (French)", flag: "🇫🇷" },
  { code: "de", name: "Deutsch (German)", flag: "🇩🇪" },
  { code: "it", name: "Italiano (Italian)", flag: "🇮🇹" },
  { code: "pt", name: "Português (Portuguese)", flag: "🇵🇹" },
  { code: "hu", name: "Magyar (Hungarian)", flag: "🇭🇺" },
  { code: "pl", name: "Polski (Polish)", flag: "🇵🇱" },
  { code: "cs", name: "Čeština (Czech)", flag: "🇨🇿" },
  { code: "sk", name: "Slovenčina (Slovak)", flag: "🇸🇰" },
  { code: "bg", name: "Български (Bulgarian)", flag: "🇧🇬" },
  { code: "ru", name: "Русский (Russian)", flag: "🇷🇺" },
  { code: "uk", name: "Українська (Ukrainian)", flag: "🇺🇦" },
  { code: "sv", name: "Svenska (Swedish)", flag: "🇸🇪" },
  { code: "no", name: "Norsk (Norwegian)", flag: "🇳🇴" },
  { code: "da", name: "Dansk (Danish)", flag: "🇩🇰" },
  { code: "fi", name: "Suomi (Finnish)", flag: "🇫🇮" },
  { code: "nl", name: "Nederlands (Dutch)", flag: "🇳🇱" },
  { code: "el", name: "Ελληνικά (Greek)", flag: "🇬🇷" },
  { code: "zh", name: "中文 (Chinese)", flag: "🇨🇳" },
  { code: "ja", name: "日本語 (Japanese)", flag: "🇯🇵" },
  { code: "he", name: "עברית (Hebrew)", flag: "🇮🇱" },
  { code: "ar", name: "العربية (Arabic)", flag: "🇸🇦" },
]

export default function RegisterPage() {
  const router = useRouter()
  const [selectedLanguage, setSelectedLanguage] = useState("ro")
  const [languageMode, setLanguageMode] = useState<"ro" | "other">("ro")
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
        redirectTo: `${window.location.origin}/auth/callback?language=${selectedLanguage}`,
        queryParams: {
          language: selectedLanguage,
        },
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
        emailRedirectTo: `${window.location.origin}/auth/callback?language=${selectedLanguage}`,
        data: {
          language: selectedLanguage,
        },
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
              Am trimis un link de înregistrare la <span className="text-white font-medium">{email}</span>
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
        <div className="w-full max-w-md space-y-6">
          {/* Logo */}
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">H</span>
            </div>
            <span className="text-white text-xl font-semibold">Hub SaaS</span>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">Creează un cont</h1>
            <p className="text-slate-400 mt-2">Înregistrează-te pentru a începe</p>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg">{error}</div>
          )}

          {/* Language Selection */}
          <div className="space-y-3">
            <Label className="text-slate-300">Selectează limba platformei</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={languageMode === "ro" ? "default" : "outline"}
                onClick={() => {
                  setLanguageMode("ro")
                  setSelectedLanguage("ro")
                }}
                className={
                  languageMode === "ro"
                    ? "flex-1 bg-blue-600 hover:bg-blue-700"
                    : "flex-1 bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
                }
              >
                🇷🇴 Română
              </Button>
              <Button
                type="button"
                variant={languageMode === "other" ? "default" : "outline"}
                onClick={() => setLanguageMode("other")}
                className={
                  languageMode === "other"
                    ? "flex-1 bg-blue-600 hover:bg-blue-700"
                    : "flex-1 bg-slate-900 border-slate-700 text-white hover:bg-slate-800"
                }
              >
                Altă limbă
              </Button>
            </div>

            {languageMode === "other" && (
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 max-h-[300px]">
                  {LANGUAGES.filter((l) => l.code !== "ro").map((lang) => (
                    <SelectItem key={lang.code} value={lang.code} className="text-white hover:bg-slate-800">
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => handleOAuthLogin("google")}
              disabled={loading}
              variant="outline"
              className="w-full bg-slate-900 border-slate-700 text-white hover:bg-slate-800 h-12"
            >
              <Chrome className="w-5 h-5 mr-3" />
              Înregistrează-te cu Google
            </Button>

            <Button
              onClick={() => handleOAuthLogin("apple")}
              disabled={loading}
              variant="outline"
              className="w-full bg-slate-900 border-slate-700 text-white hover:bg-slate-800 h-12"
            >
              <Apple className="w-5 h-5 mr-3" />
              Înregistrează-te cu Apple
            </Button>

            <Button
              onClick={() => handleOAuthLogin("github")}
              disabled={loading}
              variant="outline"
              className="w-full bg-slate-900 border-slate-700 text-white hover:bg-slate-800 h-12"
            >
              <Github className="w-5 h-5 mr-3" />
              Înregistrează-te cu GitHub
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
                  Trimite link de înregistrare
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-slate-500 text-sm">
            Ai deja un cont?{" "}
            <Link href="/login" className="text-blue-400 hover:text-blue-300">
              Autentifică-te
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Image/Branding */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-purple-600 to-blue-700 items-center justify-center p-12">
        <div className="text-center text-white max-w-lg">
          <h2 className="text-4xl font-bold mb-4">Începe acum</h2>
          <p className="text-xl text-purple-100 mb-8">Creează-ți contul și lansează-ți business-ul în câteva minute</p>
          <div className="space-y-4 text-left">
            <div className="flex items-center gap-4 bg-white/10 rounded-lg p-4">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-lg">1</div>
              <div>
                <h3 className="font-semibold">Înregistrează-te</h3>
                <p className="text-sm text-purple-200">Creează un cont gratuit</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white/10 rounded-lg p-4">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-lg">2</div>
              <div>
                <h3 className="font-semibold">Configurează</h3>
                <p className="text-sm text-purple-200">Personalizează platforma</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white/10 rounded-lg p-4">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-lg">3</div>
              <div>
                <h3 className="font-semibold">Lansează</h3>
                <p className="text-sm text-purple-200">Începe să vinzi</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
