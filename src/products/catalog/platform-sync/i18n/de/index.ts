import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Produkte",
  tags: {
    products: "Produkte",
    admin: "Admin",
  },
  post: {
    title: "Tarife und Pakete in den Katalog übernehmen",
    titleShort: "Tarifkatalog abgleichen",
    description:
      "Schreibt jeden Tarif und jedes Credit-Paket aus der Preiskonfiguration in den Produktkatalog, mit einem Preis je Währung. Eingestellte Artikel werden deaktiviert. Läuft täglich.",
    response: {
      companies: "Firmen",
      created: "Produkte angelegt",
      updated: "Produkte aktualisiert",
      prices: "Preise geschrieben",
      deactivated: "Deaktiviert",
    },
    widget: {
      hint: "Läuft täglich von selbst. Manuell jederzeit möglich: Zeilen werden per SKU zugeordnet, nie doppelt angelegt.",
      submit: "Jetzt abgleichen",
      summary:
        "{{companies}} Firmen, {{created}} angelegt, {{updated}} aktualisiert, {{prices}} Preise, {{deactivated}} deaktiviert",
    },
  },
  catalog: {
    monthly: "{{name}} (monatlich)",
    yearly: "{{name}} (jährlich)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} Credits pro Monat, monatliche Abrechnung.",
    descYearly: "{{credits}} Credits pro Monat, jährliche Abrechnung.",
    descOneTime: "{{credits}} Credits als einmalige Aufladung für Abonnenten.",
  },
  task: {
    description:
      "Hält den Produktkatalog deckungsgleich mit den Tarif- und Paketpreisen",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Anfrage prüfen",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Als Admin anmelden",
    },
    forbidden: {
      title: "Nur für Admins",
      description: "Nur Admins dürfen den Tarifkatalog abgleichen",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Eintrag nicht gefunden",
    },
    conflict: {
      title: "Konflikt",
      description: "Daten haben sich geändert, bitte erneut ausführen",
    },
    server: {
      title: "Serverfehler",
      description: "Der Tarifkatalog konnte nicht abgeglichen werden",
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
      description: "Erst speichern oder verwerfen",
    },
  },
  success: {
    title: "Abgeglichen",
    description: "Der Tarifkatalog ist aktuell",
  },
};
