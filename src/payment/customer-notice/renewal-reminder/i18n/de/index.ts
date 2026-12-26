import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "Zahlungen",
  },
  run: {
    title: "Verlängerungserinnerungen",
    titleShort: "Verlängerungserinnerungen",
    description:
      "Schreibt Whop-Abonnenten 3 Tage vor der Verlängerung eine E-Mail, einmal pro Abrechnungszeitraum. Der Testlauf zeigt, wer fällig ist, und verschickt nichts.",
    taskDescription:
      "Stündlich: Whop-Abonnenten 3 Tage vor der Verlängerung per E-Mail erinnern",
    endingPlans: "Einmalig bezahlte Laufzeiten",
    endingPlansHint:
      "Auch Kunden anschreiben, deren Laufzeit endet statt sich zu verlängern (UPI), mit Link zum erneuten Bezahlen",
    dryRun: "Testlauf",
    dryRunHint: "Zeigt, wer fällig ist, ohne etwas zu verschicken",
    due: "Fällig",
    sent: "Verschickt",
    steps: "Abos",
    submit: "Erinnerungen ausführen",
    success: "Verlängerungserinnerungen geprüft",
    nothing: "In den nächsten 3 Tagen verlängert sich kein Abo",
    nothingHint:
      "Hier erscheinen Abos, die sich innerhalb von 3 Tagen automatisch verlängern.",
    subscription: "Abo",
    renewsAt: "Verlängert sich am",
    outcomeLabel: "Ergebnis",
    outcome: {
      due: "Fällig (Testlauf)",
      sent: "Verschickt",
      alreadySent: "Für diesen Zeitraum schon verschickt",
      failed: "Versand fehlgeschlagen, nächster Lauf versucht es erneut",
      noPayment: "Keine bezahlte Zahlung gefunden",
    },
    errors: {
      validation: {
        title: "Ungültige Anfrage",
        description: "Prüfe die Eingabe und versuch es erneut",
      },
      unauthorized: {
        title: "Anmeldung nötig",
        description: "Melde dich als Admin an",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Nur für Admins",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Nichts zu erinnern",
      },
      server: {
        title: "Serverfehler",
        description: "Der Erinnerungslauf ist fehlgeschlagen",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein anderer Lauf ist aktiv",
      },
    },
  },
};
