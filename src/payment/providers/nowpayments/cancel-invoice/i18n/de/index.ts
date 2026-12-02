import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kryptorechnung stornieren",
  action: "Rechnung stornieren",
  description:
    "Die Rechnung läuft in der App ab. Über den ursprünglichen Link kann NOWPayments weiterhin Zahlungen empfangen. Bei einem verspäteten Zahlungseingang muss eine Rückerstattung geprüft werden.",
  transactionId: "Transaktions-ID",
  userId: "Konto-ID",
  success: "Rechnung in der App storniert",
  error: "Die Rechnung konnte nicht storniert werden",
  unavailable:
    "Du kannst nur offene, unbezahlte NOWPayments-Rechnungen stornieren.",
  adminRequired: "Nur Administratoren können diese Rechnung stornieren.",
  retry: "Versuch es gleich noch einmal.",
  refundReview:
    "Verspätete Kryptozahlung eingegangen. Kläre mit NOWPayments, ob eine Rückerstattung möglich ist.",
};
