import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Napíš newsletter",
  description: "Pošli skúšku na overenú e-mailovú adresu svojho účtu.",
  subject: "Predmet",
  body: "Správa",
  subjectRequired: "Zadaj predmet.",
  subjectTooLong: "Skráť predmet na najviac 180 znakov.",
  bodyRequired: "Napíš správu.",
  bodyTooLong: "Skráť správu na najviac 20 000 znakov.",
  send: "Poslať si skúšku",
  sending: "Odosiela sa skúška…",
  complete: "Skúška odoslaná",
  capturedTitle: "Skúška uložená na tomto serveri",
  captured:
    "Skúška „{{subject}}“ pre {{email}} sa uložila na tomto serveri. Žiaden e-mail neodišiel.",
  sent: "Skúška „{{subject}}“ bola odoslaná na {{email}}.",
  next: "Odberatelia nič nedostali. Over, kto by newsletter dostal.",
  recipients: "Pozrieť príjemcov",
  recipient: "Príjemca",
  capturedLabel: "Uložené na tomto serveri",
  failed: "Skúšku sa nepodarilo odoslať. Skús to znova.",
  missingAddress: "Pred odoslaním skúšky over e-mailovú adresu svojho účtu.",
  localOnly:
    "Skúška ostane v testovacom prostredí. Žiaden e-mail z neho neodíde.",
  draftSaved: "Koncept je uložený na tejto karte.",
  testSubject: "Skúška: {{subject}}",
};
