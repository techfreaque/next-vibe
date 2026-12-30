import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumente",
  tags: {
    documents: "Dokumente",
    attachments: "Anhänge",
  },
  enums: {
    recordType: {
      company: "Für die Firma",
      privateCompany: "Nur für die Firmenleitung",
      invoice: "Rechnung",
      estimate: "Angebot",
      bill: "Rechnung vom Lieferanten",
      salesOrder: "Auftrag",
      purchaseOrder: "Bestellung",
      journalEntry: "Eintrag in der Buchhaltung",
      product: "Produkt",
      contact: "Kunde oder Kontakt",
      bankStatementLine: "Zahlung auf dem Kontoauszug",
      expenseReport: "Auslagen zur Erstattung",
      vendorCredit: "Gutschrift vom Lieferanten",
    },
  },
  linkCustomer: {
    pick: "Kunden auswählen",
    search: "Kunden nach Namen suchen",
    title: "Kunden zuordnen",
    description: "Wähle den Kunden, zu dem diese Datei gehört.",
    done: "{{filename}} ist jetzt bei {{customerName}} abgelegt.",
    conflict:
      "Die Datei ist schon zugeordnet oder bei diesem Kunden bereits vorhanden.",
    customerMissing: "Wähle einen Kunden aus diesem Unternehmen.",
  },
  filing: {
    copyAddress: "Adresse kopieren",
    duplicateNext:
      "Wähle eine andere Datei oder geh zurück zu den Dokumenten und such nach dem genannten Dateinamen.",
    fileFormat: "Dateiformat",
    technicalDetails: "Technische Angaben",
    formatCode: "Technische Kennung des Dateiformats",
    checkValue: "Prüfwert für den Dateiinhalt (SHA-256)",
    folder: "Ordner",
    folderHelp: "Gib den Namen eines vorhandenen oder neuen Ordners ein.",
    withoutFolder: "Ohne Ordner",
    inFolder: "Im Ordner „{{folder}}“",
    save: "Datei speichern",
    saved: "„{{filename}}“ ist gespeichert.",
    back: "Zurück zu den Dokumenten",
    linkRecord: "Andere Ablage wählen oder Vorgang zuordnen",
    extras: "Notiz und Schlagwörter",
    share: "Dateiadresse für Kollegen kopieren",
    copied: "Dateiadresse kopiert",
    shareAccess:
      "Die Adresse funktioniert für Kollegen, die diese Datei bereits öffnen dürfen.",
    afterCopy:
      "Schick die Adresse an Kollegen, die diese Datei bereits öffnen dürfen.",
    copyError: "Versuch noch einmal, die Dateiadresse zu kopieren.",
    keepExtension: "Lass die ursprüngliche Dateiendung stehen.",
    open: "Datei ansehen",
  },
  errors: {
    recordRequired: "Wähl aus, womit du die Datei verknüpfen möchtest.",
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
        "Die Datei oder der verknüpfte Eintrag ist in dieser Firma nicht verfügbar.",
    },
    conflict: {
      title: "Bereits angehängt",
      description: "Diese Datei liegt dort bereits.",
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
    duplicate: "Genau diese Datei ist bereits als {{filename}} angehängt.",
    evidence:
      "Diese Datei unterliegt als Beleg der Aufbewahrungspflicht und kann nicht gelöscht werden. Lade stattdessen eine neuere Fassung hoch.",
    recordClosed:
      "Diese Auslagen zur Erstattung ist gebucht, bezahlt oder storniert. Neue Dateien sind nicht mehr möglich.",
    deleteRole:
      "Nur wer die Datei hochgeladen hat, Inhaber oder Admins können sie löschen.",
    includeDeleted: "Gelöschte Dateien sehen nur Inhaber und Verwalter.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Die Firma, der die Datei gehört.",
    },
    recordType: {
      label: "Gehört zu",
      description: "Wähle, wozu die Datei gehört.",
    },
    recordId: {
      label: "Verknüpfung",
      description:
        "ID der Rechnung, des Auftrags, des Eintrag in der Buchhaltunges, des Produkts oder des Kontakts.",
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
        "Suche nach Dateiname, Ordner, Notiz oder einem verknüpften Eintrag.",
      placeholder: "Nach Dateiname oder Ordner suchen",
    },
    includeDeleted: {
      label: "Gelöschte anzeigen",
      description: "Gelöschte Dateien einbeziehen (Inhaber und Verwalter).",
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
    recordType: "Art der Ablage",
    recordId: "Datensatz-ID",
    recordLabel: "Kunde oder Vorgang",
    note: "Notiz",
    tags: "Schlagwörter",
    uploadedBy: "Hochgeladen von",
    createdAt: "Hochgeladen",
    deletedAt: "Gelöscht",
    sha256: "SHA-256",
    total: "Dateien",
    canWrite: "Darf hochladen",
    contentBase64: "Inhalt",
    bytesNote: "Dateiabruf",
    isEvidence: "Buchungsbeleg",
  },
  upload: {
    title: "Datei ablegen",
    description:
      "Lege eine Datei in einem Ordner ab oder verknüpfe sie mit einem Kunden oder Vorgang.",
    success: {
      title: "Datei gespeichert",
      description: "Deine Datei ist abgelegt.",
    },
    widget: {
      destination: "Wohin gehört die Datei?",
      privateFileHint:
        "Nur Inhaber und Verwalter der Firma können diese Datei öffnen.",
      chooseTypeHint:
        "Lege eine Datei ab. Du kannst sie mit einem Kunden oder Vorgang verknüpfen.",
      pick: "Datei auswählen",
      reading: "Datei wird gelesen...",
      submit: "Anhängen",
      attached: "{{filename}} angehängt",
      another: "Weitere Datei ablegen",
      hint: "Bis {{size}}. Zum Beispiel PDF, Bilder oder Tabellen.",
    },
  },
  list: {
    title: "Dokumente",
    titleShort: "Dokumente",
    description:
      "Lege deine Dateien ab und finde sie über ihren Namen oder Ordner.",
    success: {
      title: "Dateien geladen",
      description: "Die Dateiliste ist aktuell.",
    },
    widget: {
      upload: "Datei ablegen",
      empty: "Noch keine Dateien.",
      emptyHint:
        "Lege eine Datei ab. Du kannst sie mit einem Kunden oder Vorgang verknüpfen.",
      emptyRecord: "Hier sind noch keine Dateien abgelegt.",
      count: "{{count}} Dateien",
      countOne: "1 Datei",
      presetRecent: "Zuletzt hochgeladen",
      presetInvoices: "Rechnungen",
      presetBills: "Rechnungen von Lieferanten",
      presetOrders: "Aufträge",
      presetEntries: "Einträge in der Buchhaltung",
      download: "Herunterladen",
      openRecord: "Verknüpfung öffnen",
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
      colRecord: "Verknüpft mit",
      colSize: "Größe",
      colUploaded: "Hochgeladen",
    },
  },
  download: {
    title: "Datei herunterladen",
    description: "Eine angehängte Datei mit Name und Typ abrufen.",
    success: {
      title: "Datei bereit",
      description: "Du kannst die Datei ansehen oder herunterladen.",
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
      "Entferne eine Datei. Belege, die du aufbewahren musst, bleiben erhalten.",
    success: {
      title: "Datei gelöscht",
      description:
        "Die Datei verschwindet aus der normalen Liste. Die Löschung bleibt im Protokoll stehen.",
    },
    widget: {
      confirm: "Datei löschen",
      done: "{{filename}} gelöscht",
      warning:
        "Die Datei verschwindet aus der Liste. Die Firmenleitung findet sie unter den gelöschten Dateien.",
    },
  },
};
