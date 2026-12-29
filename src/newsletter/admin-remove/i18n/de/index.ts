import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Newsletter-Abonnenten abmelden",
  description:
    "Suchen Sie das Abo über die E-Mail-Adresse. Bei der Abmeldung wird keine Nachricht verschickt.",
  failed: "Das Abo konnte nicht abgemeldet werden.",
  missing:
    "Zu dieser E-Mail-Adresse wurde kein Abo gefunden. Prüfen Sie die Schreibweise und versuchen Sie es erneut.",
  complete: "Die Prüfung der Newsletter-Abmeldung ist abgeschlossen.",
  email: "E-Mail-Adresse",
  emailRequired: "Geben Sie die E-Mail-Adresse ein.",
  subscriptionId: "Abo-ID",
  dryRun: "Probelauf",
  dryRunHelp: "Prüfen Sie die Abmeldung, ohne das Abo zu ändern.",
  wouldRemove: "Abmeldung möglich",
  removed: "Abgemeldet",
  widget: {
    match: "Abo gefunden",
    name: "Name",
    removing: "Abmeldung läuft …",
    check: "Abo suchen",
    checking: "Abo wird geprüft…",
    confirm: "Abmelden",
    cancel: "Abbrechen",
    eligible: "Prüfen Sie die Adresse vor der Abmeldung.",
    alreadyRemoved: "Diese Adresse ist bereits vom Newsletter abgemeldet",
    confirmAddress: "{{email}} ohne Benachrichtigung abmelden?",
    verifyAgain: "Prüfen Sie diese Adresse erneut, bevor Sie sie abmelden.",
  },
};
