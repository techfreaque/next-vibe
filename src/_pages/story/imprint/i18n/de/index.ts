import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Impressum: {{appName}}",
    category: "Rechtliches",
    description:
      "Impressum und gesetzliche Anbieterkennzeichnung von {{appName}}: Betreiber, Anschrift in Deutschland, Kontakt, Urheberrecht und Streitbeilegung.",
    imageAlt: "Impressum",
    keywords:
      "Impressum, Anbieterkennzeichnung, Rechtliche Hinweise, {{appName}} Impressum",
    ogTitle: "Impressum: {{appName}}",
    ogDescription:
      "Impressum und gesetzliche Anbieterkennzeichnung von {{appName}}: Betreiber, Anschrift in Deutschland, Kontakt, Urheberrecht und Streitbeilegung.",
    twitterTitle: "Impressum: {{appName}}",
    twitterDescription:
      "Impressum und gesetzliche Anbieterkennzeichnung von {{appName}}: Betreiber, Anschrift in Deutschland, Kontakt, Urheberrecht und Streitbeilegung.",
  },
  printAriaLabel: "Impressum drucken",
  onThisPage: "Auf dieser Seite",
  printButton: "Drucken",
  title: "Impressum",
  lastUpdated: "Stand: November 2026",
  bindingVersionNotice:
    "Diese Übersetzung dient nur der Information. Rechtsverbindlich ist die deutsche Fassung dieses Dokuments.",
  introduction:
    "Dieses Impressum enthält die gesetzlich vorgeschriebenen Angaben zu {{appName}} nach dem geltenden Recht.",
  sections: {
    companyInfo: {
      title: "Anbieter",
      description: "Betreiber von {{appName}}:",
      vat: "Umsatzsteuer: Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
    },
    responsiblePerson: {
      title: "Verantwortlich für den Inhalt",
      description: "Für den Inhalt dieser Website verantwortlich:",
    },
    contactInfo: {
      title: "Kontakt",
      description:
        "So erreichen Sie uns für rechtliche und geschäftliche Anfragen.",
    },
    disclaimer: {
      title: "Haftungsausschluss",
      copyright: {
        title: "Urheberrecht",
        content:
          "Alle Inhalte dieser Website sind urheberrechtlich geschützt. Jede Verwertung ohne Zustimmung ist untersagt.",
      },
      liability: {
        title: "Haftung für Inhalte",
        content:
          "Für die Vollständigkeit, Richtigkeit und Zuverlässigkeit der Informationen auf dieser Website übernehmen wir keine Gewähr.",
      },
      links: {
        title: "Haftung für Links",
        content:
          "Unsere Website kann Links zu externen Websites enthalten. Für deren Inhalte sind wir nicht verantwortlich.",
      },
    },
    disputeResolution: {
      title: "Streitbeilegung",
      description:
        "Angaben dazu, wie Streitigkeiten behandelt und beigelegt werden.",
      content:
        "Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
    },
  },
  post: {
    title: "Impressum",
    description: "Impressum-Endpunkt",
    form: {
      title: "Impressum-Konfiguration",
      description: "Impressum-Parameter konfigurieren",
    },
    response: {
      title: "Antwort",
      description: "Impressum-Antwortdaten",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verboten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Vorgang erfolgreich abgeschlossen",
    },
  },
};
