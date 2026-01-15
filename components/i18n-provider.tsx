"use client"

import type React from "react"

import { useEffect } from "react"
import i18n from "@/lib/i18n"

export function I18nProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize i18n on client side
    if (typeof window !== "undefined") {
      const savedLanguage = localStorage.getItem("platform_language")
      if (savedLanguage && i18n.language !== savedLanguage) {
        i18n.changeLanguage(savedLanguage)
      }
    }
  }, [])

  return <>{children}</>
}
