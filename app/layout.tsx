import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono, Noto_Sans_Hebrew, Noto_Sans_Arabic, Noto_Sans_SC, Noto_Sans_JP } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { I18nProvider } from "@/components/i18n-provider"

const geist = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-geist" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

const notoHebrew = Noto_Sans_Hebrew({ subsets: ["hebrew"], variable: "--font-hebrew", weight: ["400", "700"] })
const notoArabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-arabic", weight: ["400", "700"] })
const notoChinese = Noto_Sans_SC({ subsets: ["latin"], variable: "--font-chinese", weight: ["400", "700"] })
const notoJapanese = Noto_Sans_JP({ subsets: ["latin"], variable: "--font-japanese", weight: ["400", "700"] })

export const metadata: Metadata = {
  title: "Hub SaaS Factory",
  description: "Platform Management System",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${geist.variable} ${geistMono.variable} ${notoHebrew.variable} ${notoArabic.variable} ${notoChinese.variable} ${notoJapanese.variable} font-sans antialiased`}
      >
        <I18nProvider>{children}</I18nProvider>
        <Analytics />
      </body>
    </html>
  )
}
