import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Einsprüche gegen Sicherheitserstattungen",
  customer: {
    title: "Zahlungen prüfen lassen",
    refundedTitle: "Wir haben dir {{amount}} erstattet",
    voidedTitle: "Wir haben eine Zahlung über {{amount}} storniert",
    paidOn: "Kartenzahlung vom {{date}}",
    description:
      "Sieh, welche Kartenzahlungen wir aus Sicherheitsgründen erstattet oder storniert haben und wie weit deine Einsprüche sind.",
    appeal: "Einspruch mit Ausweis einlegen",
    decidedOn: "Entschieden am {{date}}",
    reason:
      "Wir haben diese Zahlung erstattet, weil wir nicht bestätigen konnten, dass sie von der Person stammt, der die Karte gehört.",
    reasonVoided:
      "Wir haben diese Zahlung storniert, bevor Geld von deiner Karte floss, weil wir nicht bestätigen konnten, dass sie von der Person stammt, der die Karte gehört.",
    notStarted: "Noch nicht eingereicht",
    approved: "Du kannst wieder mit Karte bezahlen.",
    denied:
      "Du kannst mit Kryptowährung bezahlen und den kostenlosen Tarif weiter nutzen.",
  },
  submit: {
    title: "Zahlung prüfen lassen",
    description:
      "Gib die Kartendaten zu dieser Zahlung ein. Lade einen Ausweis mit dem Namen der Person hoch, der die Karte gehört, und ein Selfie, auf dem du den Ausweis und den handgeschriebenen Code in die Kamera hältst. Auf dem Ausweis darfst du alles außer Name und Foto abdecken.",
    cardLast4: "Letzte vier Ziffern der Karte",
    issuerCountry: "Land, in dem die Karte ausgestellt wurde",
    countryHelp: "Gib das zweistellige Länderkürzel ein, etwa DE oder AT.",
    documentType: "Ausweisart",
    document: "Foto deines Ausweises",
    selfie: "Selfie mit Ausweis und Code",
    privacy:
      "Eine Person prüft deinen Einspruch und vergleicht die Fotos. Wir speichern sie bis zur Entscheidung in unserer Datenbank und löschen sie danach. Kein KI-Anbieter erhält die Fotos.",
    consent:
      "Ich willige ein, dass eine Person für diesen Einspruch mein Gesicht auf dem Selfie mit dem Ausweisfoto vergleicht.",
    message: "Was ist passiert?",
    send: "Einspruch einreichen",
    done: "Dein Einspruch ist eingegangen.",
  },
  review: {
    title: "Einsprüche gegen Sicherheitserstattungen",
    description:
      "Prüfe Einsprüche zu Zahlungen, die aus Sicherheitsgründen erstattet wurden.",
    allStatuses: "Alle Status",
    clearFilters: "Filter zurücksetzen",
    empty: "Zu diesen Filtern gibt es keine Einsprüche.",
    customer: "Konto-ID",
    identity: "Ausweisprüfung für diese Erstattung",
    openProof: "Nachweise ansehen",
    proofInstructions:
      "Vergleiche den Namen zur Karte mit dem Ausweis, prüfe beide Fotos und kontrolliere den handgeschriebenen Code.",
    cardMatched: "Die Kartenziffern und das Ausstellungsland stimmen überein.",
    cardUnverified: "Die angegebenen Kartendaten ließen sich nicht bestätigen.",
    noIdentity: "Keine Prüfung vorhanden",
    submittedAt: "Eingang am",
    decidedAt: "Entschieden am",
    reviewer: "ID der prüfenden Person",
    deletedReviewer: "Konto gelöscht",
    decide: "Über Einspruch entscheiden",
    decideDescription: "Halte die Entscheidung mit ihrer Begründung fest.",
    note: "Prüfvermerk",
    noteHint:
      "Halte fest, worauf deine Entscheidung beruht. Der Vermerk bleibt intern.",
    save: "Entscheidung speichern",
    saved: "Entscheidung gespeichert.",
  },
  fields: {
    transaction: "Zahlungs-ID",
    status: "Status",
    page: "Seite",
    more: "Weitere Ergebnisse",
    appealId: "Einspruchs-ID",
    decision: "Entscheidung",
  },
  status: {
    pending: "Prüfung steht aus",
    approved: "Stattgegeben",
    rejected: "Abgelehnt",
  },
  decision: {
    approve: "Einspruch stattgeben",
    reject: "Einspruch ablehnen",
  },
  paging: {
    previous: "Vorherige Seite",
    next: "Nächste Seite",
  },
  errors: {
    webOnly: "Öffne den Einspruch in der App.",
    cardUnavailable:
      "Wir konnten die Kartendaten zu dieser Zahlung nicht abrufen.",
    proofRequired:
      "Für die Freigabe müssen Ausweis, Selfie und passende Kartendaten vorliegen.",
    validation: "Prüfe deine Eingaben und versuche es erneut.",
    network: "Verbindung unterbrochen. Versuche es erneut.",
    unauthorized: "Melde dich an, um fortzufahren.",
    forbidden: "Für die Prüfung von Einsprüchen brauchst du Adminrechte.",
    notFound: "Dieser Einspruch wurde nicht gefunden.",
    ineligible: "Für diese Zahlung kannst du keinen Einspruch einreichen.",
    selfReview:
      "Deinen Einspruch muss eine andere Person mit Adminrechten prüfen.",
    conflict: "Zu diesem Einspruch liegt bereits eine Entscheidung vor.",
    server:
      "Die Anfrage konnte nicht abgeschlossen werden. Versuche es erneut.",
    unsaved: "Du hast ungespeicherte Änderungen.",
  },
};
