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
    settings: "Feldeinstellungen",
    companyId: "Unternehmen",
    entity: "Datensatzart",
    entityHint:
      "Wo das Feld erscheint: bei Kontakten, Produkten oder Projekten.",
    status: "Status",
    label: "Feldname",
    labelHint:
      "So, wie du den Namen eingibst, erscheint er im Datensatz und als Spaltenüberschrift.",
    labelPlaceholder: "z. B. Vertriebsgebiet, Vertragsnummer, Maschinentyp",
    fieldType: "Feldtyp",
    options: "Auswahlwerte",
    optionsHint: "Für eine Auswahlliste: ein Wert pro Zeile.",
    optionsPlaceholder: "Nord\nSüd\nExport",
    required: "Pflichtfeld",
    requiredHint: "Gib einen Wert ein, bevor du die Zusatzfelder speicherst.",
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
      "Zusatzfelder für die Kontakte, Produkte und Projekte deines Unternehmens. Du kannst sie in Listen als Spalten und Filter nutzen.",
    empty: "Noch keine eigenen Felder",
    emptyHint:
      "Lege ein Feld an, etwa für das Vertriebsgebiet oder die Vertragsnummer. Es erscheint dann bei jedem Kontakt, Produkt oder Projekt der gewählten Art.",
    success: "Eigene Felder geladen",
  },
  create: {
    title: "Eigenes Feld anlegen",
    titleShort: "Feld anlegen",
    description:
      "Lege ein Feld für alle Kontakte, Produkte oder Projekte des Unternehmens an. Der Name erscheint so, wie du ihn eingibst.",
    action: "Feld anlegen",
    success: "Feld angelegt",
  },
  update: {
    title: "Eigenes Feld bearbeiten",
    titleShort: "Feld bearbeiten",
    description:
      "Benenne ein Feld um, ändere seine Auswahlmöglichkeiten oder archiviere es. Gespeicherte Werte bleiben erhalten.",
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
    noFields: "Für Einträge dieser Art hast du noch keine eigenen Felder.",
    manage: "Felder verwalten",
    readOnly:
      "Du kannst die Werte ansehen. Zum Ändern brauchst du Mitgliedsrechte.",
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
      description: "Der Server ist nicht erreichbar. Versuch es noch einmal.",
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
      description: "Bei uns ist etwas schiefgelaufen. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Versuch es noch einmal oder lade die Seite neu.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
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
