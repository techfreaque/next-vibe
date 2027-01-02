import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Mes",
  year: "Año",
  numberFormat: "Introduce un número con este formato: {{example}}.",
  choosePercent: "¿Qué porcentaje querías indicar?",
  percentEntry: "Escribe 19 para el 19 %.",
  jsonSyntax: "Introduce un JSON válido.",
  companyCurrency: "Moneda de la empresa",
  ibanWrong:
    "Este IBAN tiene una errata. Cópialo de un extracto o una factura, como {{example}}.",
  emailWrong: "Una dirección de correo es así: {{example}}.",
  phoneNoNumber: "Un número de teléfono lleva cifras, como {{example}}.",
  phoneOdd: "Revisa el número. Un teléfono es así: {{example}}.",
  postcodeOdd:
    "Los códigos postales de {{country}} son así: {{example}}. Revísalo; puedes guardar igualmente.",
  vatWrong: "Esto no es un NIF-IVA. Es así: {{example}}.",
  vatOdd: "Los NIF-IVA de {{country}} son así: {{example}}. Revísalo.",
  vatNoPrefix:
    "Un NIF-IVA empieza por las letras del país, como {{example}}. El número fiscal es otra cosa.",
  taxIdName: "Número fiscal (Tax ID)",
  taxIdHelp: "Tal como aparece en los documentos, por ejemplo un EIN.",
  secondTaxIdHelp: "Un segundo número fiscal, si lo hay.",
  zipCode: "Código postal (ZIP)",
  stateName: "Estado",
};
