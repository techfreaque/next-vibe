import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "È scattata una regola antifrode",
    flagged: "Un pagamento è stato segnalato",
    manyMethods: "Provati più metodi di pagamento",
    refunded: "Pagamento rimborsato",
    disputed: "Contestazione della carta",
    held: "Pagamento riservato senza decisione",
  },
  flaggedBy: {
    issuer: "La banca della carta",
    resolutionCenter: "Il cliente, nel Resolution Center di Whop,",
  },
  trigger: {
    manual: "Un admin ha avviato il rimborso.",
    blockedCard:
      "La carta è di un account con i pagamenti con carta bloccati, quindi l’app ha rimborsato.",
    riskRule: "Ha rimborsato una regola antifrode.",
    flagged:
      "La banca o il cliente ha segnalato un pagamento di questo account, quindi l’app ha rimborsato.",
    issuerAlert:
      "La banca ha avvisato di una frode e il fornitore di pagamenti ha rimborsato.",
    provider: "Il fornitore di pagamenti ha rimborsato da solo.",
    admin: "Ha rimborsato un admin.",
    duplicate:
      "Il cliente ha pagato due volte cambiando carta, quindi l’app ha rimborsato un pagamento.",
    standard: "Il fornitore di pagamenti ha comunicato il rimborso.",
  },
  deleted: "account eliminato",
  noAmount: "importo sconosciuto",
  noDeadline: "nessuna scadenza indicata",
  steps: {
    dossier: {
      title: "Guarda tutti i tentativi con carta dell’account",
      effect:
        "Mostra carte, nomi, indirizzi e account collegati. Non cambia nulla.",
      link: "Apri i pagamenti dell’account",
    },
    refund: {
      title: "Rimborsa {{amount}}",
      effect:
        "Da scegliere se i tentativi qui sotto non sembrano di una sola persona vera. Il denaro torna sulla carta, il piano finisce, i crediti non usati vengono tolti, l’account non può più pagare con carta e il cliente riceve una mail. Non si può annullare.",
      link: "Apri il rimborso",
    },
    keep: {
      title: "Tieni il denaro",
      effect:
        "Da scegliere se sembra una persona vera. Chiude il caso e non cambia altro.",
      link: "Chiudi il caso",
      note: "Controllato: è una persona vera, i pagamenti restano.",
    },
    block: {
      undoReason: "Controllato: è una persona reale.",
      title: "Blocca i pagamenti con carta di questo account",
      effect:
        "Da scegliere se i tentativi qui sotto sembrano di carte rubate. L’account tiene i suoi crediti e può ancora pagare in cripto.",
      link: "Apri il blocco",
      reason: "Più metodi di pagamento in pochi minuti, sembrano carte rubate.",
    },
    sweep: {
      title: "Decidi ora il pagamento riservato",
      effect:
        "Ricontrolla tutti i pagamenti riservati e poi li addebita o li libera. Un pagamento addebitato si può rimborsare in seguito.",
      link: "Apri il controllo",
    },
    dispute: {
      title: "Rispondi alla contestazione entro: {{deadline}}",
      effect:
        "Mostra la contestazione, il motivo e le nostre prove. La risposta si dà presso il fornitore di pagamenti.",
      link: "Apri la contestazione",
    },
    told: {
      title: "Guarda se il cliente ha ricevuto la mail",
      effect:
        "Mostra le mail inviate a {{email}}. Se nessuna parla del rimborso, scrivigli. Una seconda mail non fa danni.",
      link: "Apri le mail inviate",
      close: "Chiudi il caso quando il cliente lo sa",
      closeEffect: "Chiude questo caso e non cambia altro.",
      closeNote: "Il cliente sa del rimborso.",
    },
  },
  figures: {
    attempts: "Tentativi con carta",
    amount: "Importo",
    paid: "Pagato finora da questo account",
    score: "Punteggio di rischio",
    fee: "Commissione che resta al fornitore",
    told: "Cliente avvisato",
    yes: "sì",
    no: "no",
    deadline: "Rispondere entro",
    account: "Account",
    payments: "Pagamenti",
  },
  cases: {
    decided: {
      subject: "Risolto: account {{account}}",
      summary: "Sull’account {{account}} non resta nulla da decidere.",
    },
    fraudRule: {
      subject:
        "Decidi su {{amount}}: regola antifrode sull’account {{account}}",
      summary:
        "Una regola antifrode è scattata su un pagamento con carta dell’account {{account}}. Il denaro è ancora da noi. Lo teniamo o lo rimborsiamo?",
      ifNothing:
        "Teniamo il denaro. Se il titolare segnala il pagamento, la banca lo riprende e ci addebita una commissione.",
    },
    flagged: {
      subject: "Decidi su {{amount}}: account {{account}} segnalato",
      summary:
        "{{who}} ha segnalato un pagamento dell’account {{account}}. Pagamenti che l’app rimborsa da sola: {{returning}}. Pagamenti che aspettano te: {{count}}.",
      ifNothing:
        "Teniamo il denaro. Se il titolare segnala il pagamento, la banca lo riprende e ci addebita una commissione.",
    },
    flaggedReturned: {
      subject: "Account {{account}} segnalato, nulla da decidere",
      summary:
        "{{who}} ha segnalato un pagamento dell’account {{account}}. Nessun altro pagamento aspetta te. Pagamenti che l’app rimborsa da sola: {{returning}}.",
      ifNothing: "Nulla. Arriva una mail per ogni rimborso.",
    },
    methodsPaid: {
      subject:
        "Decidi su {{amount}}: l’account {{account}} ha provato più metodi di pagamento",
      summary:
        "L’account {{account}} ha provato più metodi di pagamento in pochi minuti e sono stati addebitati {{amount}}. Li teniamo o li rimborsiamo?",
      ifNothing:
        "Teniamo il denaro. Se il titolare segnala il pagamento, la banca lo riprende e ci addebita una commissione.",
    },
    methodsUnpaid: {
      subject:
        "L’account {{account}} ha provato più metodi di pagamento, nessun addebito",
      summary:
        "L’account {{account}} ha provato più metodi di pagamento in pochi minuti. Nessun tentativo è andato a buon fine, quindi non c’è nulla da rimborsare.",
      ifNothing:
        "L’account può riprovare. Ogni pagamento con carta riuscito riceve un punteggio di rischio. Il caso si chiude dopo un giorno senza nuovi tentativi.",
    },
    refunded: {
      subject: "{{amount}} rimborsati all’account {{account}}",
      summary:
        "{{amount}} sono tornati all’account {{account}}. Non resta nulla da fare.",
      ifNothing: "Nulla. Il rimborso è registrato.",
    },
    refundedUntold: {
      subject:
        "{{amount}} rimborsati all’account {{account}}, il cliente forse non lo sa",
      summary:
        "{{amount}} sono tornati all’account {{account}}, ma non possiamo confermare che il cliente abbia ricevuto la nostra mail.",
      ifNothing: "Il rimborso può sorprendere il cliente, che ci scriverà.",
    },
    disputed: {
      subject: "Contestazione della carta per {{amount}}, account {{account}}",
      summary:
        "La banca dell’account {{account}} contesta {{amount}}. Rispondere entro: {{deadline}}.",
      ifNothing:
        "Senza risposta la banca di solito dà ragione al titolare e il denaro è perso.",
    },
    disputeClosed: {
      subject: "Contestazione per {{amount}} chiusa, account {{account}}",
      summary:
        "La contestazione per {{amount}} dell’account {{account}} è chiusa. Non c’è più nulla a cui rispondere.",
      ifNothing: "Nulla.",
    },
    held: {
      subject: "{{amount}} riservati da {{minutes}} minuti, senza decisione",
      summary:
        "Un pagamento con carta dell’account {{account}} è riservato, ma né addebitato né liberato.",
      ifNothing:
        "L’app riprova da sola. Dopo {{hours}} ore Whop addebita la carta, decisione o no.",
    },
  },
};
