import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Newsletter-Abo abmelden",
  description:
    "Melden Sie eine Adresse ohne Benachrichtigung vom Newsletter ab.",
  failed: "Das Abo konnte nicht abgemeldet werden.",
  missing: "Das Abo wurde nicht gefunden.",
  complete: "Die Prüfung der Newsletter-Abmeldung ist abgeschlossen.",
  email: "E-Mail-Adresse des Abonnenten",
  emailRequired: "Gib die E-Mail-Adresse des Abonnenten ein.",
  subscriptionId: "Abo-ID",
  dryRun: "Probelauf",
  dryRunHelp: "Prüfen Sie die Abmeldung, ohne das Abo zu ändern.",
  wouldRemove: "Abmeldung möglich",
  removed: "Abgemeldet",
  widget: {
    check: "Abo prüfen",
    checking: "Abo wird geprüft…",
    confirm: "Abmelden",
    cancel: "Abbrechen",
    eligible: "Diese Adresse kann vom Newsletter abgemeldet werden",
    alreadyRemoved: "Diese Adresse ist bereits vom Newsletter abgemeldet",
    confirmAddress: "{{email}} ohne Benachrichtigung abmelden?",
    verifyAgain: "Prüfen Sie diese Adresse erneut, bevor Sie sie abmelden.",
  },
};
