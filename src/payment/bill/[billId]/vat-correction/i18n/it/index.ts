import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Fattura rettificativa arrivata",
  description:
    "Inserisci la fattura rettificativa del fornitore. Così l'IVA torna indietro nel mese giusto.",
  billId: "Fattura",
  documentNumber: "Numero della fattura rettificativa",
  documentNumberPlaceholder: "Come sul documento",
  receivedOn: "Arrivata il",
  amount: "IVA da restituire",
  bookedOn: "Registrata il",
  submit: "Registra la rettifica",
  back: "Indietro",
  openBill: "Apri fattura",
  success: {
    title: "Rettifica IVA registrata",
    description: "Conta nella dichiarazione IVA del mese in cui è registrata.",
  },
  waiting: {
    title: "Manca ancora la fattura rettificativa",
    text: "Lo sconto del fornitore riduce l'IVA che hai detratto. {{amount}} tornano indietro nel mese in cui arriva la sua fattura rettificativa. Se non arriva, vengono registrati il {{date}}.",
  },
  booked: {
    withDocument:
      "{{amount}} di IVA restituiti il {{date}}, con la fattura rettificativa {{number}}.",
    withoutDocument:
      "{{amount}} di IVA restituiti il {{date}}. Fino ad allora non era arrivata alcuna fattura rettificativa.",
  },
  nothingWaiting: "Per questa fattura non c'è nessuna rettifica IVA in attesa.",
  invalidDay: "Scegli un giorno tra il pagamento del {{date}} e oggi.",
  closedPeriod:
    "Questa IVA appartiene al {{date}}, ma il periodo è chiuso. Riaprilo e registra di nuovo la rettifica.",
  overdue: {
    title: "Registra le rettifiche IVA scadute",
    description:
      "Registra l'IVA di sconti e stralci la cui fattura rettificativa non è arrivata in tempo.",
    booked: "Rettifiche registrate",
    blocked: "Ferme per un periodo chiuso",
  },
  errors: {
    unauthorized: {
      title: "Non autorizzato",
      description: "Accesso richiesto",
    },
    validation: {
      title: "Errore di convalida",
      description:
        "Inserisci il numero e il giorno in cui è arrivato il documento",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Per rettificare l'IVA serve il ruolo di contabile",
    },
    notFound: {
      title: "Non trovata",
      description: "Fattura non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "Per questa fattura non c'è nessuna rettifica IVA in attesa",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate",
    },
  },
  tags: {
    payment: "pagamento",
    bill: "fattura fornitore",
  },
};
