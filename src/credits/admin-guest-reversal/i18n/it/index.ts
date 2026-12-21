import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Crediti", admin: "Amministrazione" },
  title: "Storna un addebito ospite",
  description:
    "Restituisci un addebito ospite alla sua quota mensile originale.",
  fields: {
    debitId: "ID addebito",
    spendingLeadId: "ID del visitatore che ha speso i crediti",
    caseReference: "Riferimento della pratica",
  },
  submit: "Storna addebito",
  result: {
    restored: "Crediti gratuiti ripristinati",
    periodId: "Mese della quota",
    replayed: "Addebito già stornato",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla gli ID dell’addebito e del visitatore.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description:
        "Restituisci un addebito ospite alla sua quota mensile originale.",
    },
    forbidden: {
      title: "Solo per admin",
      description:
        "Restituisci un addebito ospite alla sua quota mensile originale.",
    },
    notFound: {
      title: "Addebito non trovato",
      description: "Controlla gli ID dell’addebito e del visitatore.",
    },
    conflict: {
      title: "L’addebito non può essere stornato",
      description:
        "Non è stato possibile verificare il portafoglio ospite, la quota condivisa o il mese attivo originali.",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile stornare l’addebito.",
    },
    network: {
      title: "Errore di rete",
      description: "La richiesta non ha raggiunto il server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un problema imprevisto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche",
    },
  },
  success: {
    title: "Addebito stornato",
    description: "Lo storno è stato registrato nel registro di audit.",
  },
};
