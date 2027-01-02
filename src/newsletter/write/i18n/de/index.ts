import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  companyAudience:
    "Hier stehen die Personen, die Rundbriefe von deiner Firma bekommen möchten.",
  companyReaders: "Alle angemeldeten Leser",
  senderMissing:
    "Trag die E-Mail-Adresse deines Unternehmens im Unternehmensprofil ein. Sie erscheint dann als Absender.",
  companySendUnavailable:
    "Du kannst die E-Mail ansehen und die Empfänger prüfen. Der Versand über deine Firma ist noch nicht verfügbar.",
  title: "Rundbrief schreiben",
  description:
    "Schick eine Probe an die bestätigte E-Mail-Adresse deines Kontos.",
  subject: "Betreff",
  body: "Nachricht",
  subjectRequired: "Gib einen Betreff ein.",
  subjectTooLong: "Kürze den Betreff auf höchstens 180 Zeichen.",
  bodyRequired: "Schreib deine Nachricht.",
  bodyTooLong: "Kürze die Nachricht auf höchstens 60.000 Zeichen.",
  send: "Probe an mich senden",
  sending: "Deine Probe wird verschickt …",
  complete: "Probe verschickt",
  capturedTitle: "Probe auf diesem Rechner gespeichert",
  captured:
    "Deine Probe zu „{{subject}}“ für {{email}} liegt auf diesem Rechner. Es ging keine E-Mail nach draußen.",
  sent: "Deine Probe zu „{{subject}}“ ging an {{email}}.",
  next: "Deine Abonnenten haben noch nichts bekommen. Schau nach, wer den Rundbrief bekommen würde.",
  recipients: "Empfänger ansehen",
  recipient: "Empfänger",
  capturedLabel: "Auf diesem Rechner gespeichert",
  failed: "Die Probe konnte nicht verschickt werden. Versuch es erneut.",
  missingAddress:
    "Bestätige die E-Mail-Adresse deines Kontos, bevor du eine Probe verschickst.",
  localOnly:
    "Deine Probe bleibt in dieser Testumgebung. Es geht keine E-Mail nach draußen.",
  draftSaved: "Dein Entwurf ist in diesem Fenster gespeichert.",
  saveFailed:
    "Dein Entwurf konnte hier nicht gespeichert werden. Kopiere Betreff und Nachricht, bevor du die Seite neu lädst.",
  testSubject: "Probe: {{subject}}",
  previewTitle: "E-Mail-Vorschau",
  previewAction: "E-Mail ansehen",
  previewAhead:
    "Schreib deine Nachricht. Hier siehst du sie anschließend als E-Mail.",
  editDraft: "Entwurf bearbeiten",
  from: "Von {{sender}}",
  chooseRecipients: "Empfänger auswählen",
  recipientsAhead:
    "Öffne zuerst die Vorschau. Danach wählst du aus, wer die E-Mail bekommen soll.",
  counting: "Empfänger werden gezählt …",
  countZero: "Keine Empfänger ausgewählt.",
  countOne: "1 Empfänger ausgewählt.",
  countMany: "{{count}} Empfänger ausgewählt.",
  nothingSent: "An die Abonnenten wurde noch nichts verschickt.",
  testOptions: "Mehr: Probe an dich selbst",
  localTestOptions: "Probe auf diesem Rechner",
  localTestAction: "Probe auf diesem Rechner speichern",
  sendTitle: "Rundbrief verschicken",
  sendUnavailable:
    "In dieser Testumgebung kannst du nichts an Abonnenten verschicken.",
  sendNext: "Prüf vor dem Verschicken noch einmal Betreff und Empfängerzahl.",
  reviewSend: "Versand prüfen",
  reviewTitle: "Versand prüfen",
  backToRecipients: "Zurück zu den Empfängern",
  confirmTitle: "Diesen Rundbrief verschicken?",
  confirm: "„{{subject}}“ für {{count}} Personen zum Versand vormerken?",
  confirmOne: "„{{subject}}“ für 1 Person zum Versand vormerken?",
  cancel: "Abbrechen",
  confirmButton: "Bestätigen und zum Versand vormerken",
  audienceChanged:
    "Die Empfängerzahl hat sich geändert. Prüf die Auswahl vor dem Versand erneut.",
  queueFailed:
    "Der Rundbrief konnte nicht zum Versand vorgemerkt werden. Versuch es erneut.",
  queuedTitle: "Rundbrief zum Versand vorgemerkt",
  queued: "„{{subject}}“ ist für {{count}} Empfänger zum Versand vorgemerkt.",
  queue: "Vorgemerkte E-Mails ansehen",
  tryAgain: "Erneut versuchen",
  individual: "Einzelne Adressen auswählen",
  noAddresses: "Keine Adresse passt zur Suche.",
  previous: "Vorherige Adressen",
  nextPage: "Weitere Adressen",
  sharedAudience:
    "Hier stehen Abonnenten der Plattform. Wähl die passenden Adressen für deinen Laden einzeln aus.",
  everyone: "Alle Plattform-Abonnenten",
  bodyHint:
    "Trenne Absätze mit einer Leerzeile. **fett**, > Zitat, [Link](https://…). Ein fetter Link in einer eigenen Zeile wird zum Knopf. Beginne mit „Vorschau: …“, um die Zeile im Posteingang festzulegen. Für mehrere Texte setz über jeden eine Überschrift wie „=== de active ===“: Sprache, dann active, churned oder never. Jede Sprache braucht einen Text für alle („=== de ===“) oder alle drei.",
  testTo: "Probe schicken an",
  testToHint: "Eine andere Adresse für die Probe, ohne gezählte Links.",
  textIncomplete:
    "Die Texte sind unvollständig. Jede Sprache braucht einen Text für alle oder je einen für active, churned und never.",
  linkModelUnknown:
    "Der Text verlinkt ein Modell, das es nicht gibt: {{model}}.",
  version: "Angezeigter Text",
  groups: {
    active: "Mit laufendem Abo",
    churned: "Hatten ein Abo",
    never: "Hatten nie ein Abo",
  },
};
