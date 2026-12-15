import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Il tuo messaggio, con lo spazio per la risposta, richiede circa {{needed}} token. {{model}} ne legge al massimo {{window}}, quindi non è stato inviato e non ti è stato addebitato nulla. {{models}} può leggerlo per intero: cambia modello e invialo di nuovo, oppure accorcia il messaggio.",
  splitText:
    "Questo messaggio vale circa {{needed}} token. Il modello più grande che puoi usare ne legge {{maxWindow}}, quindi non è stato inviato e non ti è stato addebitato nulla. Dividi il testo in parti più piccole e inviale una alla volta.",
  removeAttachment:
    "Messaggio e allegati valgono insieme circa {{needed}} token. Il modello più grande che puoi usare ne legge {{maxWindow}}, quindi non è stato inviato nulla e non ti è stato addebitato nulla. Togli l'allegato o invia solo la parte che ti serve.",
};
