import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "eigene felder",
    settings: "einstellungen",
  },
  enums: {
    entity: {
      contactPartner: "Kontakte",
      product: "Produkte",
      project: "Projekte",
    },
    fieldType: {
      text: "Text",
      number: "Zahl",
      date: "Datum",
      boolean: "Ja oder Nein",
      choice: "Auswahlliste",
    },
    status: {
      active: "Aktiv",
      archived: "Archiviert",
      all: "Alle",
    },
  },
  fields: {
    companyId: "Unternehmen",
    entity: "Datensatzart",
    entityHint:
      "Wo das Feld erscheint: bei Kontakten, Produkten oder Projekten.",
    status: "Status",
    label: "Bezeichnung",
    labelHint:
      "Erscheint im Datensatz und als Listenspalte, genau so, wie Sie es eingeben.",
    labelPlaceholder: "z. B. Vertriebsgebiet, Vertragsnummer, Maschinentyp",
    fieldType: "Feldtyp",
    options: "Auswahlwerte",
    optionsHint: "Für eine Auswahlliste: ein Wert pro Zeile.",
    optionsPlaceholder: "Nord\nSüd\nExport",
    required: "Pflichtfeld",
    requiredHint: "Ohne Wert lässt sich der Datensatz nicht speichern.",
    showInList: "Als Listenspalte zeigen",
    showInListHint:
      "Fügt der Liste eine Spalte und der Suche einen Filter hinzu.",
    position: "Reihenfolge",
    isActive: "Aktiv",
    isActiveHint:
      "Archivierte Felder behalten ihre Werte, werden aber ausgeblendet.",
    fieldId: "Feld",
    recordId: "Datensatz",
    values: "Werte",
    key: "Schlüssel",
    createdAt: "Angelegt",
    updatedAt: "Geändert",
    usage: "Datensätze mit Wert",
    canManage: "Darf Felder verwalten",
    canEdit: "Darf Werte bearbeiten",
    fieldsTotal: "Felder",
  },
  list: {
    title: "Eigene Felder",
    titleShort: "Eigene Felder",
    description:
      "Zusatzfelder Ihres Unternehmens für Kontakte, Produkte und Projekte, mit Listenspalten und Filtern.",
    empty: "Noch keine eigenen Felder",
    emptyHint:
      "Legen Sie ein Feld wie Vertriebsgebiet oder Vertragsnummer an. Es erscheint dann bei jedem Kontakt, Produkt oder Projekt.",
    success: "Eigene Felder geladen",
  },
  create: {
    title: "Eigenes Feld anlegen",
    titleShort: "Feld anlegen",
    description:
      "Legen Sie ein Feld für alle Kontakte, Produkte oder Projekte des Unternehmens an. Die Bezeichnung erscheint genau so, wie Sie sie eingeben.",
    action: "Feld anlegen",
    success: "Feld angelegt",
  },
  update: {
    title: "Eigenes Feld bearbeiten",
    titleShort: "Feld bearbeiten",
    description:
      "Benennen Sie ein Feld um, ändern Sie die Auswahlwerte oder archivieren Sie es. Gespeicherte Werte bleiben erhalten.",
    action: "Feld speichern",
    success: "Feld gespeichert",
  },
  values: {
    title: "Werte der eigenen Felder",
    titleShort: "Eigene Felder",
    description:
      "Die eigenen Felder des Unternehmens für einen Kontakt, ein Produkt oder ein Projekt.",
    success: "Werte geladen",
    heading: "Eigene Felder",
    noFields: "Für diese Datensatzart gibt es noch keine eigenen Felder.",
    manage: "Felder verwalten",
    readOnly:
      "Sie können diese Werte ansehen. Zum Ändern brauchen Sie Mitgliedsrechte.",
    choose: "Auswählen",
    none: "Keine Angabe",
  },
  save: {
    title: "Werte der eigenen Felder speichern",
    titleShort: "Werte speichern",
    description:
      "Speichert die Werte der eigenen Felder für einen Kontakt, ein Produkt oder ein Projekt.",
    action: "Speichern",
    success: "Werte gespeichert",
  },
  errors: {
    validation: {
      title: "Bitte Eingabe prüfen",
      description: "Ein Wert fehlt oder hat das falsche Format.",
    },
    network: {
      title: "Keine Verbindung",
      description:
        "Der Server ist nicht erreichbar. Bitte versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Bitte zuerst anmelden",
      description: "Eigene Felder gehören zu einem Unternehmenskonto.",
    },
    forbidden: {
      title: "Keine Berechtigung",
      description:
        "Felder verwalten dürfen nur Inhaber und Administratoren; Werte bearbeiten dürfen Mitglieder.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Dieses Feld oder dieser Datensatz existiert im Unternehmen nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei uns ist etwas schiefgelaufen. Bitte versuchen Sie es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description:
        "Bitte versuchen Sie es erneut oder laden Sie die Seite neu.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie Ihre Änderungen zuerst.",
    },
    conflict: {
      title: "Bezeichnung schon vergeben",
      description:
        "Ein anderes Feld dieser Datensatzart trägt bereits diese Bezeichnung.",
    },
    optionsRequired: "Eine Auswahlliste braucht mindestens einen Wert.",
    tooManyFields:
      "Pro Datensatzart sind höchstens {{max}} eigene Felder möglich.",
    invalidValue: "{{field}}: Der Wert passt nicht zu diesem Feld.",
    requiredValue: "{{field}} ist ein Pflichtfeld.",
    unknownField: "{{field}} ist kein Feld dieser Datensatzart.",
    typeLocked:
      "Sobald ein Feld Werte enthält, lässt sich sein Typ nicht mehr ändern.",
  },
};
