import { useTranslation } from "react-i18next"
import { RTL_LANGUAGES } from "@/lib/i18n"

export function useRTL() {
  const { i18n } = useTranslation()

  const isRTL = RTL_LANGUAGES.includes(i18n.language)

  return {
    isRTL,
    dir: isRTL ? "rtl" : "ltr",
    textAlign: isRTL ? "text-right" : "text-left",
    flexDirection: isRTL ? "flex-row-reverse" : "flex-row",
  }
}
