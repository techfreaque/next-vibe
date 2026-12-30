import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  title: "Posteingang",
  titleShort: "Posteingang",
  description:
    "Nachrichten aus dem Posteingang oder einem bestimmten Ordner anzeigen",
  tag: "Posteingang",

  container: {
    title: "Posteingang",
    description: "Nachrichten des ausgewählten Kontos und Ordners",
  },

  accountId: {
    label: "Postfach",
    description: "Wähle das Postfach, dessen Nachrichten du sehen willst",
    placeholder: "Postfach auswählen",
  },
  folderPath: {
    label: "Ordner",
    description: "Wähle den Ordner, dessen Nachrichten du sehen willst",
    placeholder: "Ordner auswählen",
  },

  widget: {
    linkSuggested: "{{name}} zuordnen",
    findOtherCustomer: "Anderen Kunden suchen",
    linkedCustomerName: "Zugeordneter Kunde: {{name}}",
    allMessages: "Alle Nachrichten",
    onlyUnread: "Nur ungelesene",
    writeReply: "Antwort schreiben",
    sendReply: "Antwort senden",
    shortReply: "Schreib mindestens zwei Zeichen.",
    replyStored:
      "Deine Antwort ist hier gespeichert. Sie wurde nicht verschickt.",
    findAgain:
      "Du findest den Verlauf über den Kundennamen oder den Betreff wieder.",
    linkNext: "Wähle den Kunden, damit du den Verlauf leichter wiederfindest.",
    linkCustomer: "Kunden zuordnen",
    customerLinked: "Kunde zugeordnet",
    customerUnlinked: "Kundenzuordnung entfernt",
    readSaved: "Als gelesen markiert",
    unreadSaved: "Als ungelesen markiert",
    moved: "Nachricht verschoben",
    noUnread: "Keine ungelesenen Nachrichten",
    page: "Seite",
    allAccounts: "Alle Postfächer",
    search: "Betreff, Kunde oder Adresse suchen",
    back: "Zurück zum Posteingang",
    previousMessage: "Vorherige Nachricht",
    nextMessage: "Nächste Nachricht",
    previousPage: "Neuere Nachrichten",
    nextPage: "Ältere Nachrichten",
    selectMessage: "Wähle eine Nachricht zum Lesen aus",
    reply: "Antworten",
    replyPlaceholder: "Antwort schreiben",
    replySent: "Antwort gesendet",
    download: "Herunterladen",
    attachments: "Anhänge",
    noMatches: "Keine passenden Nachrichten",
    allFolders: "Alle Ordner",
    empty: "Keine Nachrichten in diesem Ordner",
    noSubject: "Ohne Betreff",
    unread: "Ungelesen",
    markRead: "Als gelesen markieren",
    markUnread: "Als ungelesen markieren",
    moveTo: "In Ordner verschieben",
  },

  messages: {
    label: "Nachrichten",
    uid: { label: "UID" },
    messageId: { label: "Nachrichten-ID" },
    subject: { label: "Betreff" },
    from: { label: "Von" },
    to: { label: "An" },
    date: { label: "Datum" },
    isRead: { label: "Gelesen" },
    isFlagged: { label: "Markiert" },
    folderPath: { label: "Ordner" },
    bodyText: { label: "Inhalt" },
  },

  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüf deine Eingaben",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Anmeldung erforderlich",
    },
    server: {
      linkCustomer:
        "Die Zuordnung konnte nicht gespeichert werden. Versuch es erneut.",
      title: "Serverfehler",
      description: "Interner Serverfehler",
      detail: "Posteingang konnte nicht geladen werden: {{error}}",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
    forbidden: { title: "Kein Zugriff", description: "Zugriff verweigert" },
    network: {
      title: "Netzwerkfehler",
      description: "Netzwerkfehler aufgetreten",
    },
    notFound: {
      customer:
        "Dieser Kunde ist nicht mehr verfügbar. Wähle einen anderen Kunden.",
      message:
        "Diese Nachricht ist nicht mehr verfügbar. Öffne sie erneut im Posteingang.",
      title: "Konto nicht gefunden",
      description: "Das Postfach wurde nicht gefunden",
    },
    conflict: {
      title: "Konflikt",
      description: "Anfrage steht im Konflikt mit vorhandenen Daten",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast ungespeicherte Änderungen",
    },
  },

  success: {
    title: "Posteingang geladen",
    description: "Nachrichten erfolgreich abgerufen",
  },
};
