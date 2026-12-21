import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Zahlungsbuchungen nachholen",
    titleShort: "Buchungen nachholen",
    description:
      "Bucht Zahlungen erneut, deren Webhook vor dem Eintrag im Anbieter-Ledger kam. Whop, Stripe und NOWPayments, mit wachsenden Pausen zwischen den Versuchen.",
    tag: "Zahlungen",
    submit: "Jetzt ausführen",
    yes: "Ja",
    no: "Nein",
    fields: {
      whopPaymentId: {
        label: "Whop-Zahlungs-ID",
        description:
          "Buchung für eine bereits bestätigte Whop-Zahlung erneut versuchen",
      },
      limit: {
        label: "Maximale Zahlungen",
        description: "Obergrenze der Zahlungen pro Lauf",
      },
      dryRun: {
        label: "Probelauf",
        description: "Nur zählen, was fällig ist, nichts buchen",
      },
    },
    response: {
      dueCount: "Jetzt fällig",
      postedCount: "Gebucht",
      pendingCount: "Wartet weiter",
      abandonedCount: "Aufgegeben, bitte von Hand buchen",
      dryRun: "Probelauf",
    },
    errors: {
      saleNotFound: {
        title: "Whop-Zahlungs-ID",
        description: "Keine passende bestätigte Whop-Zahlung gefunden",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Als Admin anmelden, um das auszuführen",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Nur Admins dürfen Zahlungsbuchungen nachholen",
      },
      server: {
        title: "Serverfehler",
        description: "Zahlungsbuchungen konnten nicht nachgeholt werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      validation: {
        title: "Ungültige Eingabe",
        description: "Prüfe die Obergrenze",
      },
    },
    success: {
      title: "Nachholen abgeschlossen",
      description: "Fällige Zahlungen wurden beim Anbieter geprüft",
    },
  },
  task: {
    name: "Zahlungsbuchungen nachholen",
    description:
      "Alle 10 Minuten: bucht Zahlungen, deren Webhook vor dem Anbieter-Ledger kam",
  },
};
