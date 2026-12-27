import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  parentalConsent:
    "Bist du unter 16, brauchst du für den Newsletter die Zustimmung eines Elternteils oder einer anderen sorgeberechtigten Person.",
  heading: "Newsletter abonnieren",
  subheadingPublic: "Neue unzensierte Modelle, Produkt-Updates, kein Spam.",
  subheadingLoggedIn: "Neue unzensierte Modelle, Produkt-Updates, kein Spam.",
  bonusGuest:
    "Mit einem Konto bis zu {{freeCreditsSignedIn}} Gratis-Credits im Monat, mit Newsletter-Bonus bis zu {{freeCreditsMax}}.",
  bonusGuestLink: "Gratis registrieren",
  bonusAccount:
    "Berechtigte Konten können mit einem bestätigten Abo monatlich {{bonusCredits}} zusätzliche Gratis-Credits erhalten, insgesamt bis zu {{freeCreditsMax}}.",
  emailPlaceholder: "du@beispiel.de",
  invalidEmail: "Gib eine gültige E-Mail-Adresse ein.",
  subscribe: "Abonnieren",
  success: "Fast geschafft. Bestätige die E-Mail in deinem Postfach.",
  error: "Das hat nicht geklappt. Versuch es noch einmal.",
  privacy: "Jederzeit mit einem Klick abbestellbar.",
  loggedInHint: "Wir senden ihn an die E-Mail deines Kontos.",
  pending: {
    title: "Bestätigung im Postfach",
    bodyWithEmail: "Der Bestätigungslink ging an {{email}}.",
    body: "Der Bestätigungslink liegt in deinem Postfach.",
    bonus:
      "Berechtigte Konten können monatlich {{bonusCredits}} zusätzliche Gratis-Credits erhalten",
    resend: "E-Mail erneut senden",
    resending: "Wird gesendet...",
    resent: "Gesendet. Nicht da? Spam-Ordner prüfen.",
  },
  subscribedNotice: {
    title: "Du bist dabei",
    body: "Neue Modelle und Produkt-Updates landen in deinem Postfach.",
    manage: "Verwalten oder abbestellen",
  },
};
