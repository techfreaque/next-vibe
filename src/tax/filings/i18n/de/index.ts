import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Zurück",
  list: {
    title: "Melderegister",
    description:
      "Steuermeldungen, Abschlüsse und Originalbestätigungen nach Unternehmen und Zeitraum einsehen.",
    empty: "Für diese Auswahl gibt es keine Meldungen.",
    clearPeriod: "Alle Zeiträume",
    total: "Meldungen",
  },
  record: {
    title: "Meldung",
    description:
      "Was gemeldet wurde, für welchen Zeitraum, und ob das Amt den Eingang bestätigt hat.",
    file: "Die Datei",
    history: "Verlauf",
  },
  draft: {
    title: "Meldungsentwurf anlegen",
    description:
      "Wähle Meldeart, Zeitraum und Verfahren aus. Das Register speichert eine unveränderliche Kopie der Datei.",
    save: "Entwurf speichern",
    saved: "Entwurf erfasst",
    controlHelp:
      "Für einen regulären KVDPH erzeugt der Bericht die Datei. Häng die amtliche XML-Datei an, wenn du eine bestätigte Meldung berichtigst oder ersetzt.",
    attachmentHelp:
      "Häng genau die PDF- oder XML-Datei an, die du einreichen willst. Gib den Formularcode aus der Datei ein. Die Datei darf höchstens 2 MiB groß sein.",
    choosePeriod: "Zeitraum wählen",
    firstFiling: "Keine, dies ist die erste",
  },
  actions: {
    chooseFiling: "Meldung auswählen",
    title: "Meldung bearbeiten",
    description: "Wähle eine Aktion und prüfe die Angaben zur Meldung.",
    export: "Download vorbereiten",
    simulate: "Simulation starten",
    confirm: "Eingangsbestätigung erfassen",
    saved: "Meldung aktualisiert",
    save: "Übernehmen",
    exportHelp:
      "Verwende die gespeicherte Datei im zuständigen Portal. Sichere die positive Eingangsbestätigung der Behörde und erfasse sie hier.",
    simulationHelp: "Die Simulation läuft lokal und erzeugt eine Testreferenz.",
    confirmedHelp:
      "Eine berechtigte Person hat eine positive Eingangsbestätigung der genannten Behörde erfasst.",
    receiptHelp:
      "Häng die positive Originalbestätigung als PDF oder XML an. Die Datei darf höchstens 2 MiB groß sein.",
    attest:
      "Ich habe die positive Eingangsbestätigung mit dem Unternehmen, dem Zeitraum und der konkreten Meldedatei abgeglichen.",
    saveOriginal: "Originaldatei speichern",
    portal: "Meldeportal",
    guide: "Amtliche eDane-Anleitung",
    form: "Amtliches Formular oder Meldehinweise",
    report: "Zugehörigen Bericht öffnen",
    replace: "Ersatzmeldung anlegen",
    correct: "Berichtigung anlegen",
  },
  original: {
    title: "Originale Eingangsbestätigung",
    description:
      "Lade die Originaldatei herunter, die beim Erfassen der Bestätigung hinterlegt wurde.",
  },
  fields: {
    company: "Unternehmen",
    filing: "Meldungs-ID",
    country: "Land",
    kind: "Meldeart",
    mode: "Verfahren",
    status: "Status",
    source: "Dateiquelle",
    period: "Zeitraum",
    from: "Zeitraumbeginn",
    to: "Zeitraumende",
    form: "Formularcode",
    formFrom: "Formular gültig ab",
    formTo: "Formular gültig bis",
    previous: "Berichtigt oder ersetzt eine frühere Meldung",
    relation: "Bezug",
    artifact: "Meldedatei",
    mediaType: "Dateityp",
    original: "Originaldatei",
    sha256: "SHA-256",
    created: "Entwurf erfasst",
    operator: "Verantwortliche Person",
    platform: "Zugriffskanal",
    downloaded: "Download bereitgestellt",
    resolved: "Ergebnis erfasst",
    successor: "Folgemeldung",
    simulation: "Testreferenz",
    reference: "Referenz der Eingangsbestätigung",
    issuer: "Ausstellende Behörde",
    submitted: "Eingereicht am",
    acknowledged: "Eingang bestätigt am",
    receipt: "Positive Eingangsbestätigung",
    page: "Seite",
  },
  kinds: {
    vat: "Umsatzsteuererklärung",
    control: "Umsatzsteuer-Kontrollmeldung",
    statements: "Jahresabschluss",
  },
  modes: {
    manual: "Manuelle Einreichung",
    sandbox: "Probelauf",
  },
  statuses: {
    draft: "Entwurf",
    downloaded: "Heruntergeladen",
    simulated: "Probelauf fertig",
    confirmed: "Eingang bestätigt",
  },
  relations: {
    correction: "Berichtigung zu",
    replacement: "Ersatz für",
  },
  sources: {
    report: "Aus dem Bericht erzeugt",
    operator: "Original manuell hinterlegt",
  },
  errors: {
    invalid: "Prüfe die Angaben zur Meldung.",
    forbidden:
      "Du brauchst für diese Aktion die entsprechende Berechtigung im Unternehmen.",
    missing:
      "Zu diesem Unternehmen und dieser ID wurde keine Meldung oder Originaldatei gefunden.",
    conflict:
      "Die Aktion ist mit dem aktuellen Stand der Meldung, einer Folgemeldung oder der Bestätigung unvereinbar.",
    server: "Die Aktion ist fehlgeschlagen. Versuch es erneut.",
    unsaved: "Prüfe die ungespeicherten Änderungen.",
    period: "Gib einen gültigen Zeitraum für diese Meldeart ein.",
    previous:
      "Wähle eine passende Vorgängermeldung für dasselbe Unternehmen, Formular und Verfahren sowie denselben Zeitraum.",
    artifact:
      "Häng die konkrete PDF- oder XML-Datei an und prüfe den Formularcode.",
    control:
      "Die Kontrollmeldung muss zum amtlichen Formular, zum Unternehmen, zum Zeitraum und zur Meldevariante passen und die XSD-Prüfung bestehen.",
    receipt:
      "Häng die positive Eingangsbestätigung an und prüfe Referenz, Daten und Prüfsumme der Meldedatei.",
  },
};
