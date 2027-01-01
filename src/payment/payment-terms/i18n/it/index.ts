import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagamenti",
  subCategory: "Termini di pagamento",
  tags: {
    paymentTerms: "termini di pagamento",
  },
  defaults: {
    immediate: "Rimessa diretta vista fattura",
    days14: "14 gg data fattura",
    days30: "30 gg data fattura",
    days30Discount2: "30 gg data fattura, sconto 2% entro 10 gg",
    half30: "50% subito, 50% a 30 gg",
  },
  describe: {
    now: "{{percent}}% subito",
    days: "{{percent}}% a {{days}} giorni",
    endOfMonth: "{{percent}}% a {{days}} giorni fine mese",
    discount: "Sconto {{discount}}% per pagamento entro {{days}} giorni",
  },
  schedule: {
    heading: "Termini di pagamento: {{name}}",
    instalment: "{{amount}} in scadenza il {{date}}",
    discount:
      "Paga {{amount}} entro il {{date}} (sconto del {{percent}}% per pagamento anticipato)",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda a cui appartengono questi termini di pagamento.",
      placeholder: "Scegli un'azienda",
    },
    termId: {
      label: "Termini di pagamento",
      description: "I termini di pagamento da modificare.",
    },
    name: {
      label: "Nome",
      description:
        "Compare in fattura e negli elenchi di selezione, ad esempio 30 gg data fattura.",
      placeholder: "30 gg data fattura",
    },
    note: {
      label: "Dicitura sui documenti",
      description: "Stampata in fattura. Se vuota, vengono stampate le rate.",
      placeholder: "Pagamento a 30 giorni data fattura, senza sconti.",
    },
    lines: {
      label: "Rate",
      description:
        "Indica la quota del totale e il numero di giorni alla scadenza di ogni rata. Le quote devono sommare al 100%.",
    },
    percent: { label: "Quota (%)" },
    days: { label: "Giorni" },
    endOfMonth: { label: "Fine mese" },
    discountPercent: { label: "Sconto (%)" },
    discountDays: { label: "Giorni per lo sconto" },
  },
  response: {
    id: "ID",
    name: "Nome",
    summary: "Rate",
    note: "Dicitura sui documenti",
    isActive: "Attivo",
    isDefault: "Predefinito",
    canWrite: "Modificabile",
    lineCount: "Rate",
  },
  list: {
    title: "Termini di pagamento",
    titleShort: "Termini di pagamento",
    description:
      "Scadenze, rate e sconti per pagamento anticipato da usare nelle tue fatture.",
    success: {
      title: "Termini di pagamento caricati",
      description: "Ecco i termini di pagamento dell'azienda.",
    },
    widget: {
      add: "Nuovi termini di pagamento",
      edit: "Modifica",
      archive: "Archivia",
      empty: "Nessun termine di pagamento.",
      standardBadge: "Predefinito",
    },
  },
  create: {
    title: "Nuovi termini di pagamento",
    titleShort: "Nuovi termini",
    description:
      "Imposta le rate e, se vuoi, uno sconto per pagamento anticipato.",
    success: {
      title: "Termini di pagamento creati",
      description:
        "Ora puoi scegliere questi termini in un contatto o in una fattura.",
    },
  },
  update: {
    title: "Modifica termini di pagamento",
    titleShort: "Modifica termini",
    description:
      "Le modifiche valgono per le nuove fatture. Le fatture già emesse mantengono le loro scadenze.",
    success: {
      title: "Termini di pagamento salvati",
      description: "Le nuove fatture useranno i termini modificati.",
    },
  },
  archive: {
    title: "Archivia termini di pagamento",
    titleShort: "Archivia",
    description: "Nasconde questi termini negli elenchi di selezione.",
    success: {
      title: "Termini di pagamento archiviati",
      description: "Non compaiono più negli elenchi di selezione.",
    },
    widget: {
      consequence:
        "I contatti mantengono questi termini finché non ne scegli altri. Le fatture già emesse non cambiano.",
    },
  },
  lineEditor: {
    add: "Aggiungi rata",
    remove: "Rimuovi",
    total: "Totale: {{percent}}%",
  },
  widget: {
    back: "Indietro",
    cancel: "Annulla",
    create: "Crea",
    save: "Salva",
  },
  errors: {
    sumNot100: "Le quote delle rate devono sommare esattamente al 100%.",
    discountDays:
      "Il termine per usufruire dello sconto non può superare la scadenza della rata.",
    termNotFound: "Questi termini di pagamento non esistono in questa azienda.",
    noCompany: "Non fai ancora parte di alcuna azienda.",
    validation: {
      title: "Controlla i dati",
      description: "Alcuni valori mancano o non rientrano nei limiti.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i termini di pagamento.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Il tuo ruolo in questa azienda non ti consente di modificare i termini di pagamento.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "Questi termini di pagamento non esistono in questa azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile elaborare i termini di pagamento.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "I termini di pagamento sono cambiati nel frattempo. Ricarica la pagina e riprova.",
    },
  },
  missedDiscount: {
    late: "Lo sconto è scaduto il {{date}} e il pagamento è arrivato dopo. Il resto è ancora da pagare.",
    short:
      "È stato pagato troppo poco per ottenere lo sconto. Il resto è ancora da pagare.",
  },
};
