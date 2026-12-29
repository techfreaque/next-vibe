import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Scrivi una newsletter",
  description: "Invia una prova all’indirizzo verificato del tuo account.",
  subject: "Oggetto",
  body: "Messaggio",
  subjectRequired: "Inserisci un oggetto.",
  subjectTooLong: "Riduci l’oggetto a un massimo di 180 caratteri.",
  bodyRequired: "Scrivi il tuo messaggio.",
  bodyTooLong: "Riduci il messaggio a un massimo di 20.000 caratteri.",
  send: "Inviami una prova",
  sending: "Invio della prova…",
  complete: "Prova inviata",
  capturedTitle: "Prova salvata in locale",
  captured:
    "La prova «{{subject}}» per {{email}} è stata salvata su questo server. Nessuna email è uscita.",
  sent: "La prova «{{subject}}» è stata inviata a {{email}}.",
  next: "I tuoi iscritti non hanno ricevuto nulla. Controlla chi riceverebbe la newsletter.",
  recipients: "Vedi i destinatari",
  recipient: "Destinatario",
  capturedLabel: "Salvato in locale",
  failed: "Non è stato possibile inviare la prova. Riprova.",
  missingAddress:
    "Conferma l’indirizzo del tuo account prima di inviare una prova.",
  localOnly:
    "La prova resta in questo ambiente di test. Non partirà nessuna email.",
  draftSaved: "Bozza salvata in questa scheda.",
  testSubject: "Prova: {{subject}}",
};
