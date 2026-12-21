import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Credits", admin: "Verwaltung" },
  title: "Gastabbuchung rückgängig machen",
  description:
    "Schreibt eine Gastabbuchung dem ursprünglichen Monatskontingent wieder gut.",
  fields: {
    debitId: "Abbuchungs-ID",
    spendingLeadId: "ID des verbrauchenden Leads",
    caseReference: "Fallreferenz",
  },
  submit: "Abbuchung rückgängig machen",
  result: {
    restored: "Wiederhergestellte Gratis-Credits",
    periodId: "Kontingentmonat",
    replayed: "Abbuchung bereits rückgängig gemacht",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description:
        "Prüfe die Abbuchungs-ID und die ID des verbrauchenden Leads.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description:
        "Schreibt eine Gastabbuchung dem ursprünglichen Monatskontingent wieder gut.",
    },
    forbidden: {
      title: "Nur für Admins",
      description:
        "Schreibt eine Gastabbuchung dem ursprünglichen Monatskontingent wieder gut.",
    },
    notFound: {
      title: "Abbuchung nicht gefunden",
      description:
        "Prüfe die Abbuchungs-ID und die ID des verbrauchenden Leads.",
    },
    conflict: {
      title: "Rückbuchung nicht möglich",
      description:
        "Die ursprüngliche Gast-Wallet, der gemeinsame Pool oder der aktive Monat konnte nicht bestätigt werden.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Abbuchung konnte nicht rückgängig gemacht werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Die Anfrage hat den Server nicht erreicht",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist schiefgelaufen",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen",
    },
  },
  success: {
    title: "Abbuchung rückgängig gemacht",
    description: "Die Rückbuchung wurde im Prüfprotokoll erfasst.",
  },
};
