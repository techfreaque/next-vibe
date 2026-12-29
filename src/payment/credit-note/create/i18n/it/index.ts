import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    ar: "crediti verso clienti",
    creditNote: "nota di credito",
  },
  post: {
    title: "Crea nota di credito",
    titleShort: "Nota di credito",
    description:
      "Emetti una nota di credito totale o parziale per una fattura registrata. La nota storna il credito, il ricavo e l’IVA corrispondenti.",
    form: {
      title: "Crea nota di credito",
      description: "Emetti una nota di credito per una fattura già emessa",
    },
    response: {
      success: "Nota di credito creata",
      message: "Messaggio di stato",
      creditNote: {
        title: "Nota di credito",
        subtitle: "Dati della nota di credito",
        id: "ID della nota di credito",
        invoiceId: "ID della fattura originale",
        companyId: "ID dell’azienda",
        currency: "Valuta",
        status: "Stato",
        amount: "Importo",
        reason: "Motivo",
        createdAt: "Data di creazione",
        updatedAt: "Ultima modifica",
      },
    },
    errors: {
      invalidCorrection:
        "Inserisci un prezzo inferiore che riduca il totale della fattura.",
      alreadyCorrected:
        "Il prezzo di questo articolo è già stato corretto. Apri la nota di credito per vedere la correzione.",
      creditLines:
        "Inserisci quantità positive e usa le aliquote IVA della fattura originale.",
      creditLimit: "È più di quanto puoi ancora accreditare su questa fattura.",
      originalPosting:
        "Riconcilia la registrazione contabile della fattura originale prima di emettere la nota di credito.",
      posting:
        "Controlla la valuta aziendale, il periodo contabile aperto e i conti della scrittura originale.",
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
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
        description: "Accesso non consentito",
      },
      notFound: {
        title: "Non trovato",
        description: "Fattura non trovata",
      },
      conflict: {
        title: "Impossibile emettere la nota di credito",
        description:
          "Puoi emettere note di credito solo per fatture in attesa di pagamento o già pagate",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description:
        "Nota di credito creata e registrazione contabile effettuata",
    },
    widget: {
      correctionHint: "Inserisci il prezzo corretto.",
      correctPrice: "Correggi il prezzo in fattura",
      chooseLine: "Quale articolo ha il prezzo sbagliato?",
      newPrice: "Prezzo unitario corretto al netto dell’IVA",
      openAfter: "Da pagare dopo la correzione {{amount}}",
      sentNote: "Nota di credito inviata",
      resendNote: "Invia di nuovo",
      prepareSupplement: "Prepara una fattura per la differenza",
      openAfterSupplement:
        "Quando emetti la fattura aggiuntiva, il cliente ti dovrà in tutto {{amount}}.",
      supplementHint:
        "Fattura separatamente i {{amount}} aggiuntivi. I pagamenti già registrati restano sulla fattura originale.",
      supplementLine: "{{item}} (differenza di prezzo per {{reference}})",
      sendNote: "Invia nota di credito",
      readFailed: "Impossibile caricare la fattura selezionata",
      retryRead: "Ricarica la fattura",
      number: "Numero della nota di credito",
      amountLabel: "{{label}} · {{amount}}",
      available: "Importo ancora accreditabile",
      dismiss: "Chiudi",
      namedSource: "Fattura originale {{reference}}",
      sourceInvoice: "Fattura originale",
      changeInvoice: "Cambia fattura",
      openNamedNote: "Apri la nota di credito {{reference}}",
      openNote: "Apri la nota di credito",
      itemsHint:
        "Modifica la quantità o il prezzo delle righe da accreditare. Potrai verificare gli importi prima di emettere la nota di credito.",
      remainsAfter: "Totale corretto della fattura {{amount}}",
      settleCredit: "Rimborsa o conserva",
      reviewCredit: "Verifica la nota di credito",
      backToItems: "Torna alle righe",
      reviewStep: "Righe da accreditare",
      openNamedSource: "Apri la fattura {{reference}}",
      openSource: "Apri la fattura originale",
      chooseInvoice: "Seleziona una fattura emessa",
      modes: {
        amount: "Un importo",
        items: "Righe selezionate",
        full: "Intera fattura",
      },
      amountQuestion: "Quanto era di troppo?",
      amountHint: "IVA inclusa. Viene corretta insieme all’importo.",
      amountLimit:
        "Puoi accreditare al massimo {{amount}}. Inserisci un importo più basso.",
      amountLine: "Correzione di prezzo per {{reference}}",
      partial: "Righe selezionate",
      creditTotal: "Importo della nota di credito",
      unavailable: "Non ci sono importi accreditabili per questa fattura.",
      issue: "Emetti nota di credito",
      issued: "Nota di credito emessa",
      back: "Indietro",
      submit: "Crea nota di credito",
    },
  },
  invoiceId: {
    label: "ID della fattura",
    description: "Fattura per cui emetti la nota di credito",
    placeholder: "Inserisci l’ID della fattura",
  },
  companyId: {
    label: "ID dell’azienda",
    description: "Società che emette la nota di credito",
    placeholder: "Inserisci l’ID dell’azienda",
  },
  reason: {
    label: "Motivo",
    description: "Motivo per cui emetti la nota di credito",
    placeholder: "Descrivi il motivo della nota di credito",
  },
  lineItems: {
    label: "Righe",
    description:
      "Indica le righe da accreditare. Se lasci il campo vuoto, viene stornato l’intero importo.",
    placeholder: "",
  },
};
