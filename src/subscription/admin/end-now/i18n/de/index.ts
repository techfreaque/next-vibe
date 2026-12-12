import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Abo sofort beenden",
  action: "Sofort beenden",
  description:
    "Ein Abo nach vollständiger Erstattung oder bei einer Rückbuchung beenden.",
  confirm:
    "Der Zugang endet sofort. Für dieses Abo fallen keine weiteren regelmäßigen Zahlungen an.",
  subscriptionId: "Abo-ID",
  paymentId: "Zahlungs-ID",
  endedAt: "Beendet am",
  ended: "Abo beendet",
  errors: {
    unauthorized: "Melde dich an, um fortzufahren.",
    forbidden: "Nur Administratoren können dieses Abo beenden.",
    validation: "Gib gültige IDs für Abo und Zahlung ein.",
    notFound: "Das Abo wurde nicht gefunden.",
    conflict:
      "Diese Zahlung berechtigt nicht mehr zur Beendigung. Lade die Aboliste neu und prüfe die letzte Zahlung.",
    server: "Das Abo konnte nicht beendet werden.",
    provider: "Der Zahlungsanbieter konnte die Kündigung nicht bestätigen.",
    unsaved: "Deine Änderungen wurden noch nicht gespeichert.",
  },
};
