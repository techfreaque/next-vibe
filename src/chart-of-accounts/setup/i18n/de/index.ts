import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE: "SKR03 (2024)",
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Österreich (ÖKR)",
      DE: "Deutschland",
      XX: "Allgemeine IFRS-Vorlage",
      SK: "Slowakei (Rámcová účtová osnova)",
    },
  },
  post: {
    title: "Kontenplan einrichten",
    titleShort: "Kontenplan einrichten",
    description:
      "Ergänze die Konten deines Unternehmens mit einer Standardvorlage.",
    companyId: {
      label: "Unternehmen",
      description: "Wähle das Unternehmen aus.",
      placeholder: "Unternehmen auswählen",
    },
    country: {
      label: "Kontenplanvorlage",
      description: "Wähle die Kontenstruktur, die du ergänzen willst.",
      placeholder: "Vorlage auswählen",
    },
    chart: {
      label: "Kontenrahmen",
      once: "Du wählst einmal. Nach dem Einrichten lässt er sich nicht mehr wechseln.",
      skr03:
        "Schon ausgewählt. Passt, solange deine Steuerberatung nichts anderes sagt.",
      skr04:
        "Nimm ihn, wenn deine Steuerberatung mit SKR04 arbeitet. Er ist wie die Bilanz aufgebaut.",
      kept: "Diese Firma hat schon {{chart}}. Ihre Konten bleiben, wie sie sind.",
      wrongCountry: "Wähle einen Kontenrahmen, der zum Land gehört.",
    },
    response: {
      created: "Konten angelegt",
      skipped: "Konten beibehalten",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um einen Kontenplan einzurichten",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Prüfe das Unternehmen und die Kontenplanvorlage.",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description:
          "Nur Unternehmenseigentümer und Administratoren können Konten einrichten",
      },
      server: {
        title: "Serverfehler",
        description: "Wende die Vorlage erneut an.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Einrichtung prüfen",
        description:
          "Lade die Konten des Unternehmens neu, bevor du die Vorlage anwendest.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Vorlage nicht gefunden",
        description: "Keine Kontenplanvorlage für dieses Land gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Kontenplan bereit",
      description:
        "Die Vorlage ist angewendet. Sieh dir die neuen und vorhandenen Konten an.",
    },
    widget: {
      review: "Einrichtung prüfen",
      previewLoading: "Vorhandene Konten werden geladen…",
      previewFailed: "Die aktuelle Kontenzahl ist nicht verfügbar.",
      existing: "Vorhandene Konten: {{count}}.",
      empty: "Für dieses Unternehmen gibt es noch keine Konten.",
      consequences:
        "Die Einrichtung ergänzt fehlende Kontonummern aus der Vorlage und erhält bestehende Daten.",
      submit: "Konten aus Vorlage hinzufügen",
      back: "Zurück",
      viewAccounts: "Kontenplan öffnen",
      viewPeriods: "Buchungsperioden ansehen",
    },
  },
  title: "Kontenplan-Einrichtung",
  description: "Unternehmenskonten aus Vorlage initialisieren",
  category: "Kontenplan",
  tag: "Einrichten",
};
