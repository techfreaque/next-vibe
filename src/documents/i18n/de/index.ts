import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumente",
  tags: {
    documents: "Dokumente",
    attachments: "Anhänge",
  },
  enums: {
    recordType: {
      company: "Allgemeine Unternehmensdatei",
      privateCompany: "Private Firmendatei",
      invoice: "Rechnung",
      estimate: "Angebot",
      bill: "Eingangsrechnung",
      salesOrder: "Auftrag",
      purchaseOrder: "Bestellung",
      journalEntry: "Buchungssatz",
      product: "Produkt",
      contact: "Kontakt",
      bankStatementLine: "Kontoauszugsposition",
      expenseReport: "Spesenabrechnung",
      vendorCredit: "Lieferantengutschrift",
    },
  },
  errors: {
    recordRequired: "Wähl den Datensatz, zu dem die Datei gehört.",
    validation: {
      title: "Dateiangaben prüfen",
      description: "Einige Felder fehlen oder haben das falsche Format.",
    },
    unauthorized: {
      title: "Bitte zuerst anmelden",
      description: "Melde dich an, um mit Firmendateien zu arbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Deine Rolle in dieser Firma erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diese Datei oder dieser Datensatz existiert in der Firma nicht.",
    },
    conflict: {
      title: "Bereits angehängt",
      description: "Genau diese Datei hängt schon an diesem Datensatz.",
    },
    server: {
      title: "Speichern fehlgeschlagen",
      description: "Fehler auf dem Server. Bitte gleich noch einmal versuchen.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Prüf deine Verbindung und versuch es erneut.",
    },
    unknown: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Ein unerwarteter Fehler ist aufgetreten. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Nicht gespeicherte Änderungen",
      description: "Lade die gewählte Datei erst hoch oder verwirf sie.",
    },
    tooLarge: "Die Datei ist größer als {{size}}.",
    badType:
      "Erlaubt sind PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT und ODS. Der Inhalt muss zur Dateiendung passen.",
    invalidContent: "Der Dateiinhalt ist nicht lesbar.",
    duplicate:
      "Genau diese Datei ist bereits als {{filename}} angehängt (Datei-ID {{id}}).",
    evidence:
      "Diese Datei unterliegt als Beleg der Aufbewahrungspflicht und kann nicht gelöscht werden. Lade stattdessen eine neuere Fassung hoch.",
    recordClosed:
      "Diese Spesenabrechnung ist gebucht, bezahlt oder storniert. Neue Dateien sind nicht mehr möglich.",
    deleteRole:
      "Nur wer die Datei hochgeladen hat, Inhaber oder Admins können sie löschen.",
    includeDeleted: "Gelöschte Dateien sehen nur Inhaber und Admins.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Die Firma, der die Datei gehört.",
    },
    recordType: {
      label: "Belegart",
      description: "Zu welcher Art Datensatz die Datei gehört.",
    },
    recordId: {
      label: "Datensatz",
      description:
        "ID der Rechnung, des Auftrags, des Buchungssatzes, des Produkts oder des Kontakts.",
    },
    filename: {
      label: "Dateiname",
      description: "Name mit Endung, z. B. auftrag-unterschrieben.pdf.",
    },
    mimeType: {
      label: "Dateityp",
      description: "MIME-Typ der Datei, z. B. application/pdf.",
    },
    contentBase64: {
      label: "Datei",
      description: "Der Dateiinhalt, Base64-kodiert. Höchstens 10 MB.",
    },
    note: {
      label: "Notiz",
      description:
        "Optional: Was die Datei ist, z. B. vom Kunden unterschrieben.",
    },
    tags: {
      label: "Schlagwörter",
      description:
        "Optionale Schlagwörter, um die Datei später wiederzufinden.",
    },
    tag: {
      label: "Schlagwort",
      description: "Nur Dateien mit diesem Schlagwort anzeigen.",
    },
    search: {
      label: "Suche",
      description:
        "Dateien nach Dateiname, Notiz, Name oder Nummer des verknüpften Eintrags suchen.",
      placeholder: "Dateien durchsuchen",
    },
    includeDeleted: {
      label: "Gelöschte anzeigen",
      description: "Gelöschte Dateien einbeziehen (Inhaber und Admins).",
    },
    page: { label: "Seite", description: "Seitennummer." },
    pageSize: { label: "Pro Seite", description: "Dateien pro Seite." },
    attachmentId: {
      label: "Datei",
      description: "ID der angehängten Datei.",
    },
    reason: {
      label: "Grund",
      description:
        "Warum die Datei entfernt wird. Bleibt im Änderungsprotokoll erhalten.",
    },
  },
  response: {
    id: "Datei-ID",
    filename: "Dateiname",
    mimeType: "Typ",
    length: "Größe",
    recordType: "Belegart",
    recordId: "Datensatz-ID",
    recordLabel: "Datensatz",
    note: "Notiz",
    tags: "Schlagwörter",
    uploadedBy: "Hochgeladen von",
    createdAt: "Hochgeladen",
    deletedAt: "Gelöscht",
    sha256: "SHA-256",
    total: "Dateien",
    canWrite: "Darf hochladen",
    contentBase64: "Inhalt",
    bytesNote: "Download",
    isEvidence: "Buchungsbeleg",
  },
  upload: {
    title: "Datei hochladen",
    description:
      "Lade eine Unternehmensdatei hoch oder häng sie an einen Datensatz an.",
    success: {
      title: "Datei angehängt",
      description: "Die Datei ist am Datensatz gespeichert.",
    },
    widget: {
      destination: "Datei zuordnen",
      privateFileHint:
        "Nur Inhaber und Admins der Firma können diese Datei öffnen.",
      chooseTypeHint:
        "Lade eine allgemeine Unternehmensdatei hoch oder wähl den zugehörigen Datensatz.",
      pick: "Datei auswählen",
      reading: "Datei wird gelesen...",
      submit: "Anhängen",
      attached: "{{filename}} angehängt",
      another: "Weitere Datei anhängen",
      hint: "PDF, Bilder, Office-Dateien, XML, TXT oder CSV. Maximal {{size}}.",
    },
  },
  list: {
    title: "Dokumente",
    titleShort: "Dokumente",
    description: "Dateien des Unternehmens und Anhänge zu seinen Datensätzen.",
    success: {
      title: "Dateien geladen",
      description: "Die Dateiliste ist aktuell.",
    },
    widget: {
      upload: "Datei hochladen",
      empty: "Noch keine Dateien.",
      emptyHint:
        "Lade eine allgemeine Unternehmensdatei hoch oder wähl den zugehörigen Datensatz.",
      emptyRecord: "An diesem Datensatz hängen noch keine Dateien.",
      count: "{{count}} Dateien",
      countOne: "1 Datei",
      presetRecent: "Zuletzt hochgeladen",
      presetInvoices: "Rechnungen",
      presetBills: "Eingangsrechnungen",
      presetOrders: "Aufträge",
      presetEntries: "Buchungssätze",
      download: "Herunterladen",
      openRecord: "Datensatz öffnen",
      delete: "Löschen",
      deleted: "Gelöscht",
      evidence: "Beleg",
      by: "von {{name}}",
      noCompany:
        "Tritt einer Firma bei oder leg eine an, um Dateien abzulegen.",
      panelTitle: "Dateien",
      attach: "Datei anhängen",
      allTypes: "Alle Arten",
      back: "Zurück",
      retry: "Erneut versuchen",
      loading: "Dateien werden geladen...",
      emptyFiltered: "Keine Dateien passen zu diesen Filtern.",
      clearFilters: "Filter zurücksetzen",
      colFile: "Datei",
      colRecord: "Datensatz",
      colSize: "Größe",
      colUploaded: "Hochgeladen",
    },
  },
  download: {
    title: "Datei herunterladen",
    description: "Eine angehängte Datei mit Name und Typ abrufen.",
    success: {
      title: "Datei bereit",
      description: "Die Datei steht zum Download bereit.",
    },
    agentNote:
      "Der Dateiinhalt wird nicht an KI- oder MCP-Aufrufer übertragen. Öffne den Datensatz in der Web-App, um die Datei herunterzuladen oder anzusehen.",
    widget: {
      download: "Herunterladen",
      noPreview:
        "Für diesen Dateityp gibt es keine Vorschau. Lade die Datei herunter, um sie zu öffnen.",
      webOnly: "Öffne die Web-App, um diese Datei herunterzuladen.",
      back: "Zurück",
      openPdf: "PDF öffnen",
      details: "Dateidetails",
      previewExcerpt:
        "Die Vorschau zeigt den Anfang. Lade die Datei herunter, um den Rest zu lesen.",
      previewAlt: "Vorschau von {{filename}}",
    },
  },
  delete: {
    title: "Datei löschen",
    description:
      "Entfernt eine Datei von einem Datensatz. Dateien an gebuchten Vorgängen bleiben als Beleg erhalten.",
    success: {
      title: "Datei gelöscht",
      description:
        "Die Datei ist am Datensatz ausgeblendet und bleibt im Änderungsprotokoll erhalten.",
    },
    widget: {
      confirm: "Datei löschen",
      done: "{{filename}} gelöscht",
      warning:
        "Die Datei verschwindet vom Datensatz. Inhaber und Admins finden sie weiterhin unter den gelöschten Dateien.",
    },
  },
};
