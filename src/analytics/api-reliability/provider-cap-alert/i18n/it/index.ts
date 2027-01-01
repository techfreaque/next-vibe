import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} rifiuta le nostre richieste: credito finito",
      summary:
        "{{provider}} rifiuta le nostre richieste perché lì il nostro credito è finito. Questo saldo non possiamo leggerlo da soli.",
    },
    outage: {
      subject: "{{model}} non risponde tramite {{provider}}",
      summary:
        "{{count}} richieste sono fallite in {{hours}} e nessuna è passata. {{others}}",
    },
    near: {
      subject: "{{provider}}: usato il {{percent}} del limite giornaliero",
      summary:
        "Oggi sono stati spesi {{spent}} su {{cap}}. Al limite, {{provider}} rifiuta tutto fino a mezzanotte UTC.",
    },
    cap: {
      subject: "{{provider}} ha raggiunto il limite giornaliero",
      summary:
        "{{provider}} rifiuta le nostre richieste fino a mezzanotte UTC, perché la nostra chiave ha raggiunto il limite giornaliero. Speso oggi: {{spent}}.",
    },
  },
  others: {
    some: "Lo hanno anche altri fornitori: {{names}}.",
    none: "Nessun altro fornitore lo ha, quindi nessuno può usarlo.",
  },
  cause: {
    empty:
      "È {{provider}} stesso a dire che il nostro credito non copre la richiesta.",
    concurrency:
      "{{provider}} non accetta altre richieste contemporanee (429).",
    context:
      "Le richieste sono più lunghe di quanto accetta {{provider}} (400).",
    worker: "{{provider}} non ha macchine libere per questo (546).",
    stream: "{{provider}} interrompe le risposte.",
    http: "{{provider}} risponde con l'errore {{status}}.",
    cap: "Il limite è impostato nel nostro account presso {{provider}}, non nella nostra app.",
  },
  ifNothing: {
    empty: "I modelli che ha solo {{provider}} continuano a non rispondere.",
    some: "Ogni richiesta perde prima tempo presso {{provider}}.",
    none: "Chi sceglie {{model}} riceve un errore.",
    cap: "I modelli che ha solo {{provider}} non funzionano fino a mezzanotte UTC.",
  },
  steps: {
    topUp: {
      title: "Ricarica {{provider}}",
      effect: "I modelli rispondono di nuovo pochi minuti dopo il pagamento.",
    },
    errors: {
      title: "Leggi i messaggi di errore",
      effect: "Mostra gli errori di questo modello. Non cambia nulla.",
      link: "Apri gli errori",
    },
    provider: {
      title: "Controlla il nostro account presso {{provider}}",
      effect: "Cerca un guasto, un limite o un nuovo nome del modello.",
      link: "Apri {{provider}}",
    },
    off: {
      title: "Togli il modello da {{provider}}",
      effect:
        "Disattiva questo percorso nella lista dei modelli e pubblica la versione.",
      undo: "Riattiva il percorso.",
    },
    raise: {
      title: "Alza o togli il limite giornaliero",
      effect:
        "Si imposta nel nostro account presso {{provider}}. I modelli rispondono di nuovo subito.",
    },
  },
  figures: {
    failed: "Richieste fallite",
    spent: "Speso oggi",
    cap: "Limite giornaliero",
    route: "Percorso",
  },
  over: {
    empty:
      "{{provider}} non rifiuta richieste per mancanza di credito da {{hours}}.",
    unused:
      "Da {{hours}} non passa nulla da {{provider}} a {{model}}, quindi non si sa se risponde di nuovo.",
    subject: "Risolto: {{subject}}",
    outage: "{{model}} risponde di nuovo tramite {{provider}}.",
    cap: "Da mezzanotte UTC il limite riparte da zero.",
  },
};
