/** Transcribed from Carta intestata BMC.docx and info.vcf supplied by the client. */
export const BMC_BRANDING = {
  firmName: "La Boscarina Mining Consulting",
  heading: "LA BOSCARINA",
  specialty: "GEOLOGIA APPLICATA - IDROGEOLOGIA - MINING CONSULTING",
  professional: "Dott. Geol. Mario Lunghi",
  address: "Via Pietro Donati n. 48 - 26013 - Crema (CR)",
  phone: "0373/80351",
  fax: "0373/258535",
  mobile: "347/5347591",
  email: "info@laboscarina.com",
  taxId: "00986970192",
  footer: "Via Pietro Donati n. 48 - 26013 - Crema (CR) - Tel. & Fax 0373/258535 - Tel. 0373/80351 - Cell. 347/5347591 - E-mail: info@laboscarina.com - P. IVA: 00986970192",
  logoPath: "/assets/logo-bmc.png",
  logoWidth: 1204,
  logoHeight: 1386,
} as const;

/** Recognize the existing prototype defaults when migrating saved branding. */
export function isBmcFirm(firmName: string): boolean {
  return [
    BMC_BRANDING.firmName,
    "BMC - Boscarina Mining Consulting",
    "BMC - La Boscarina Mining Consulting",
  ].some((name) => name.toLowerCase() === firmName.trim().toLowerCase());
}
