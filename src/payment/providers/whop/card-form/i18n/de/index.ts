import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zahlung abschließen",
  back: "Zurück zu den Plänen",
  loading: "Zahlungsformular lädt",
  failed: "Das Zahlungsformular lässt sich nicht laden.",
  openHosted: "Stattdessen auf der Seite von Whop bezahlen",
  pay: "{{price}} bezahlen",
  paying: "Zahlung läuft …",
  perMonth: "{{price}} im Monat, verlängert sich bis zur Kündigung",
  perYear: "{{price}} im Jahr, verlängert sich bis zur Kündigung",
  once: "{{price}} einmalig",
  declined:
    "Die Zahlung hat nicht geklappt. Prüfe deine Angaben oder nimm eine andere Karte.",
  endpointTitle: "Kartenzahlung",
  description:
    "Bezahlt einen offenen Checkout mit den Angaben aus dem Zahlungsformular",
  closed: "Dieser Checkout ist geschlossen. Wähle deinen Plan noch einmal.",
  signIn: "Melde dich an, um zu bezahlen.",
  notStarted:
    "Die Zahlung konnte nicht gestartet werden. Es wurde nichts abgebucht. Versuche es noch einmal.",
  paid: "Bezahlt",
};
