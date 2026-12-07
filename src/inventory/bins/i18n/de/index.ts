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
      "Durchsuchen Sie physische Lagerplätze, Zonen, Gänge und Regale je Lager.",
    success: "Lagerplätze geladen",
    empty: "Für diesen Bereich wurden noch keine Lagerplätze angelegt.",
    createAction: "Neuer Lagerplatz",
    back: "Zurück",
    allStatuses: "Alle Status",
    activeOnly: "Nur aktive",
    inactiveOnly: "Nur inaktive",
    pickCompany: "Wählen Sie ein Unternehmen aus, um Lagerplätze anzuzeigen.",
    totalLabel: "Lagerplätze gesamt",
    activeLabel: "Aktive Lagerplätze",
    zonesLabel: "Zonen",
    statusActive: "Aktiv",
    statusInactive: "Inaktiv",
  },
  create: {
    title: "Lagerplatz anlegen",
    titleShort: "Neuer Lagerplatz",
    description:
      "Definieren Sie einen Lagerplatzcode mit optionaler Zone, Gang und Regal.",
    success: "Lagerplatz erstellt",
    createdNotice: "Lagerplatz {{code}} ist im Lager {{warehouseName}} bereit.",
    submitAction: "Lagerplatz anlegen",
    sectionTitle: "Lagerplatz-Koordinaten",
    backToList: "Alle Lagerplätze",
    createAnother: "Weiteren anlegen",
  },
  fields: {
    id: "Lagerplatz-ID",
    companyId: "Unternehmen",
    warehouseId: "Lager",
    warehouseName: "Lager",
    warehouseCode: "Lagercode",
    code: "Lagerplatzcode",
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
