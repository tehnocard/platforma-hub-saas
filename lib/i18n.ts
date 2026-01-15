import i18n from "i18next"
import { initReactI18next } from "react-i18next"

import ar from "../locales/ar.json"
import bg from "../locales/bg.json"
import cs from "../locales/cs.json"
import da from "../locales/da.json"
import de from "../locales/de.json"
import el from "../locales/el.json"
import en from "../locales/en.json"
import es from "../locales/es.json"
import fi from "../locales/fi.json"
import fr from "../locales/fr.json"
import he from "../locales/he.json"
import hu from "../locales/hu.json"
import it from "../locales/it.json"
import ja from "../locales/ja.json"
import nl from "../locales/nl.json"
import no from "../locales/no.json"
import pl from "../locales/pl.json"
import pt from "../locales/pt.json"
import ro from "../locales/ro.json"
import ru from "../locales/ru.json"
import sk from "../locales/sk.json"
import sv from "../locales/sv.json"
import uk from "../locales/uk.json"
import zh from "../locales/zh.json"

export const RTL_LANGUAGES = ["ar", "he"]

const resources = {
  ar: { translation: ar },
  bg: { translation: bg },
  cs: { translation: cs },
  da: { translation: da },
  de: { translation: de },
  el: { translation: el },
  en: { translation: en },
  es: { translation: es },
  fi: { translation: fi },
  fr: { translation: fr },
  he: { translation: he },
  hu: { translation: hu },
  it: { translation: it },
  ja: { translation: ja },
  nl: { translation: nl },
  no: { translation: no },
  pl: { translation: pl },
  pt: { translation: pt },
  ro: { translation: ro },
  ru: { translation: ru },
  sk: { translation: sk },
  sv: { translation: sv },
  uk: { translation: uk },
  zh: { translation: zh },
}

i18n.use(initReactI18next).init({
  resources,
  lng: typeof window !== "undefined" ? localStorage.getItem("platform_language") || "ro" : "ro",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
})

i18n.on("languageChanged", (lng) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("platform_language", lng)

    // Set RTL direction for Arabic and Hebrew
    if (RTL_LANGUAGES.includes(lng)) {
      document.documentElement.dir = "rtl"
      document.documentElement.lang = lng
    } else {
      document.documentElement.dir = "ltr"
      document.documentElement.lang = lng
    }
  }
})

export default i18n
