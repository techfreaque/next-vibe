import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  companyAudience:
    "Qui trovi chi ha accettato di ricevere le newsletter della tua azienda.",
  companyReaders: "Tutti gli iscritti",
  senderMissing:
    "Aggiungi l’indirizzo email al profilo aziendale per mostrarlo come mittente.",
  companySendUnavailable:
    "L’invio dalla tua azienda non è ancora disponibile. Puoi vedere l’anteprima e controllare i destinatari.",
  title: "Scrivi una newsletter",
  description: "Invia una prova all’indirizzo verificato del tuo account.",
  subject: "Oggetto",
  body: "Messaggio",
  subjectRequired: "Inserisci un oggetto.",
  subjectTooLong: "Riduci l’oggetto a un massimo di 180 caratteri.",
  bodyRequired: "Scrivi il tuo messaggio.",
  bodyTooLong: "Riduci il messaggio a un massimo di 60.000 caratteri.",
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
  saveFailed:
    "Impossibile salvare la bozza in questa scheda. Copia l’oggetto e il messaggio prima di ricaricare la pagina.",
  testSubject: "Prova: {{subject}}",
  previewTitle: "Anteprima dell’email",
  previewAction: "Visualizza l’email",
  previewAhead: "Scrivi il messaggio per vedere qui come apparirà nell’email.",
  editDraft: "Modifica la bozza",
  from: "Da {{sender}}",
  chooseRecipients: "Scegli i destinatari",
  recipientsAhead: "Apri prima l’anteprima, poi scegli a chi inviare l’email.",
  counting: "Conteggio dei destinatari…",
  countZero: "Nessun destinatario selezionato.",
  countOne: "1 destinatario selezionato.",
  countMany: "{{count}} destinatari selezionati.",
  nothingSent: "Agli iscritti non è stata ancora inviata alcuna email.",
  testOptions: "Altro: inviati una prova",
  localTestOptions: "Prova su questo dispositivo",
  localTestAction: "Salva la prova su questo dispositivo",
  sendTitle: "Invia la newsletter",
  sendUnavailable:
    "In questo ambiente di prova l’invio agli iscritti è disattivato.",
  sendNext:
    "Prima di inviare, controlla ancora l’oggetto e il numero di destinatari.",
  reviewSend: "Controlla prima dell’invio",
  reviewTitle: "Verifica prima dell’invio",
  backToRecipients: "Torna ai destinatari",
  confirmTitle: "Inviare questa newsletter?",
  confirm: "Mettere «{{subject}}» in coda per {{count}} persone?",
  confirmOne: "Mettere «{{subject}}» in coda per 1 persona?",
  cancel: "Annulla",
  confirmButton: "Conferma e metti in coda",
  audienceChanged:
    "Il numero di destinatari è cambiato. Controlla la selezione prima dell’invio.",
  queueFailed: "Non è stato possibile mettere la newsletter in coda. Riprova.",
  queuedTitle: "Newsletter in coda",
  queued: "«{{subject}}» è in coda per {{count}} destinatari.",
  queue: "Vedi le email in uscita",
  tryAgain: "Riprova",
  individual: "Scegli singoli indirizzi",
  noAddresses: "Nessun indirizzo corrisponde alla ricerca.",
  previous: "Indirizzi precedenti",
  nextPage: "Altri indirizzi",
  sharedAudience:
    "Questi sono gli iscritti alla piattaforma. Per raggiungere determinati clienti, seleziona i loro indirizzi uno alla volta.",
  everyone: "Tutti gli iscritti alla piattaforma",
  bodyHint:
    "Separa i paragrafi con una riga vuota. **grassetto**, > citazione, [link](https://…). Un link in grassetto da solo su una riga diventa un pulsante. Inizia con “Preview: …” per scegliere la riga visibile nella posta in arrivo. Per più testi, metti sopra ognuno un titolo come “=== it active ===”: la lingua, poi active, churned o never. Ogni lingua richiede un testo per tutti (“=== it ===”) oppure tutti e tre.",
  testTo: "Invia la prova a",
  testToHint: "Un altro indirizzo per la prova, senza contare i clic.",
  textIncomplete:
    "Mancano dei testi. Ogni lingua richiede un testo per tutti oppure uno ciascuno per active, churned e never.",
  linkModelUnknown: "Il testo rimanda a un modello che non esiste: {{model}}.",
  version: "Testo mostrato",
  groups: {
    active: "Con un piano attivo",
    churned: "Hanno avuto un piano",
    never: "Mai avuto un piano",
  },
};
