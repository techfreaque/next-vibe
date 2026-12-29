import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rundbrief schreiben",
  description:
    "Schick eine Probe an die bestätigte E-Mail-Adresse deines Kontos.",
  subject: "Betreff",
  body: "Nachricht",
  subjectRequired: "Gib einen Betreff ein.",
  subjectTooLong: "Kürze den Betreff auf höchstens 180 Zeichen.",
  bodyRequired: "Schreib deine Nachricht.",
  bodyTooLong: "Kürze die Nachricht auf höchstens 20.000 Zeichen.",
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
  testSubject: "Probe: {{subject}}",
};
