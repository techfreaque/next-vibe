import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ondate di iscrizioni automatiche",
  titleShort: "Ondate di iscrizioni",
  description:
    "Gli account di un'ondata di iscrizioni automatiche condividono un'unica quota gratuita mensile. I crediti acquistati restano a ciascun account e nessuno viene bloccato.",
  submit: "Esegui",
  fields: {
    dryRun: {
      label: "Solo anteprima",
      description: "Mostra cosa cambierebbe senza modificare nulla",
    },
    lookbackDays: {
      label: "Giorni indietro",
      description: "Le ondate più vecchie restano come sono",
    },
    undo: {
      label: "Annulla un'ondata",
      description:
        "ID dell'ondata. I suoi account riottengono la propria quota gratuita e la regola non tocca più questa ondata",
    },
  },
  result: {
    wave: "Ondata",
    accounts: "Account",
    inUse: "Usati davvero",
    alreadyShared: "Già condivisi",
    toPool: "Da raggruppare",
    none: "Nessuna ondata di iscrizioni automatiche in questo periodo.",
    preview: "Anteprima, nulla è cambiato",
    pooled: "Account raggruppati",
    released: "Account usciti",
    undone: "Account ripristinati",
  },
  success: {
    title: "Fatto",
    description:
      "Gli account di un'ondata di iscrizioni automatiche condividono un'unica quota gratuita mensile. I crediti acquistati restano a ciascun account e nessuno viene bloccato.",
  },
  mail: {
    subject: "{{count}} iscrizioni automatiche: {{wave}}",
    summary:
      "Finora {{count}} account da una sola ondata automatica. Questa è l'unica email in merito, i prossimi compaiono nello strumento e nel report giornaliero.",
    effect:
      "Condividono un'unica quota gratuita mensile. Ricevono il codice di iscrizione e nessun'altra email: niente benvenuto, niente newsletter, niente avviso per ogni iscrizione. Un account che paga o viene usato in due giorni esce dall'ondata.",
    action:
      "Controlla che non ci siano persone reali. Se ce ne sono, annulla l'ondata da lì.",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla il numero di giorni e l'ID dell'ondata.",
    },
    access: {
      title: "Solo per amministratori",
      description: "Accedi con un account amministratore.",
    },
    notFound: {
      title: "Nessuna ondata raggruppata con questo ID",
      description: "L'anteprima mostra gli ID delle ondate.",
    },
    server: {
      title: "Impossibile elaborare le ondate di iscrizioni",
      description: "La causa è indicata nel log del server.",
    },
  },
};
