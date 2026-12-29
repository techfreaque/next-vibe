import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "lager",
    warehouse: "lagerhaus",
    bins: "lagerplaetze",
  },
  list: {
    title: "Lagerplätze",
    titleShort: "Lagerplätze",
    description:
      "Regale und Plätze in Ihren Lagern, damit jeder die Ware findet.",
    success: "Lagerplätze geladen",
    empty: "Noch keine Lagerplätze",
    back: "Zurück",
    createAction: "Neuer Lagerplatz",
    statusInactive: "Inaktiv",
    emptyHint:
      "Geben Sie jedem Regal einen kurzen Code wie A-01. Dann lagern Sie Chargen dort ein und finden sie wieder.",
  },
  create: {
    title: "Neuer Lagerplatz",
    titleShort: "Neuer Lagerplatz",
    description:
      "Geben Sie einem Regal einen kurzen Code. Zone, Gang und Regal helfen beim Finden.",
    success: "Lagerplatz angelegt",
    createdNotice: "Lagerplatz {{code}} ist im Lager {{warehouseName}} bereit.",
    submitAction: "Lagerplatz anlegen",
    sectionTitle: "Wo ist der Platz?",
    backToList: "Alle Lagerplätze",
    createAnother: "Weiteren anlegen",
  },
  fields: {
    id: "Lagerplatz-ID",
    companyId: "Unternehmen",
    warehouseId: "Lager",
    warehouseName: "Lager",
    warehouseCode: "Lagercode",
    code: "Code",
    zone: "Zone",
    aisle: "Gang",
    shelf: "Regal",
    isActive: "Aktiv",
    createdAt: "Erstellt am",
    updatedAt: "Aktualisiert am",
    bins: "Lagerplätze",
    total: "Gesamt",
    location: "Position",
    status: "Status",
    search: "Suchen",
  },
  placeholders: {
    code: "z. B. A-01-S2",
    zone: "z. B. Kühlzone",
    aisle: "z. B. Gang 01",
    shelf: "z. B. Regal 2B",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um auf Lagerplätze zuzugreifen.",
    },
    validation: {
      title: "Ungültige Lagerplatzdaten",
      description: "Prüfen Sie das ausgewählte Lager und den Lagerplatzcode.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung, Lagerplätze dieses Unternehmens zu verwalten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Das angeforderte Lager oder der Lagerplatz wurde nicht gefunden.",
    },
    conflict: {
      title: "Doppelter Lagerplatzcode",
      description:
        "Ein Lagerplatz mit diesem Code existiert in diesem Lager bereits.",
    },
    server: {
      title: "Serverfehler",
      description: "Lagerplätze konnten derzeit nicht verarbeitet werden.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bei der Verarbeitung der Lagerplätze ist ein Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description:
        "Die Verbindung wurde beim Laden der Lagerplätze unterbrochen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen in diesem Formular.",
    },
  },
};
