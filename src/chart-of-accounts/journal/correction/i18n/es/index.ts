import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "Corregir",
  reverseOnly: "Solo anular",
  hintTitle: "¿Importe o cuenta equivocados?",
  hint: "Corrige el asiento: el antiguo se anula y el correcto se registra en un solo paso.",
  corrected: "Corregido",
  corrects: "Sustituye a",
  correctedBy: "Sustituido por",
  previousAmount: "Antes {{amount}}",
  errors: {
    notFound: "Este asiento no existe.",
    alreadyCorrected:
      "Este asiento ya se corrigió con {{number}}. Corrige ese.",
    ownedElsewhere:
      "Este asiento viene de otra parte, como una factura, el banco o un préstamo. Cámbialo allí.",
  },
};
