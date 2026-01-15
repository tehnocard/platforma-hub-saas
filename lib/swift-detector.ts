interface SwiftMapping {
  [key: string]: string
}

const ROMANIAN_SWIFT_CODES: SwiftMapping = {
  AAAA: "ARSPRO22",
  BFER: "BFER",
  BITR: "BTRIRO22",
  BRDE: "BRDERO22",
  BTRL: "BTRLRO22",
  CECERO22: "CECERO22",
  CITI: "CITIRO2X",
  DEUTRO2X: "DEUTRO2X",
  EXIM: "EXIM",
  FNNBRO22: "FNNBRO22",
  INGB: "INGBRO2X",
  OTPV: "OTPVRO22",
  PIRB: "PIRB",
  PORL: "PORLRO22",
  ROIN: "ROINRO22",
  RZBR: "RZBR",
  TREZ: "TREZRO22",
  UGBI: "UGBIRO22",
  VBBU: "VBBU",
  WBAN: "WBAN",
}

export function detectSwiftFromIban(iban: string): string {
  if (!iban || iban.length < 8) return ""

  const cleanIban = iban.replace(/\s/g, "").toUpperCase()

  if (!cleanIban.startsWith("RO")) return ""

  const bankCode = cleanIban.substring(4, 8)

  return ROMANIAN_SWIFT_CODES[bankCode] || ""
}
