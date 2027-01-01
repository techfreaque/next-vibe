import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "{{count}} registrazioni automatiche il {{day}}",
      summary:
        "Uno script ha creato {{count}} account il {{day}}. Quel giorno ci sono state {{all}} registrazioni, di solito {{normal}}.",
      ifNothing:
        "Non succede altro. Gli account condividono un solo credito gratuito e gli acquisti funzionano.",
    },
    limits: {
      subject:
        "Limiti dei crediti gratuiti raggiunti {{count}} volte in un'ora",
      summary:
        "In un'ora, {{count}} tentativi da {{networks}} reti hanno incontrato i nostri limiti dei crediti gratuiti. I limiti hanno retto.",
      ifNothing:
        "Non si rompe niente. Tutti possono ancora registrarsi e comprare.",
    },
  },
  cause: {
    unopened:
      "Sono stati chiesti codici di registrazione senza che la nostra app sia mai partita in un browser. Lo fa solo uno script.",
    pattern: "Gli account sono nati nello stesso modo in poco tempo: {{label}}",
    limits: "Più spesso: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "troppi account su una rete",
    signups: "troppe registrazioni su una rete",
    hosting: "troppi account presso un hosting",
    visitors: "troppi visitatori su un indirizzo",
    related: "i visitatori collegati condividono un solo credito",
  },
  steps: {
    shared: {
      title: "Gli account condividono un solo credito gratuito",
      effect:
        "Non possono moltiplicare i crediti gratuiti. I crediti comprati restano a ogni account e nessuno è bloccato.",
    },
    look: {
      title: "Controlla che non ci siano persone vere",
      effect:
        "Mostra l'ondata e quanti dei suoi account sono usati davvero. Non cambia nulla.",
      link: "Apri le ondate",
    },
    undo: {
      title: "Libera l'ondata se sono persone vere",
      effect:
        "Ogni account riavrà il proprio credito gratuito e la regola lascerà in pace questa ondata per sempre.",
      link: "Apri la liberazione",
    },
    report: {
      title: "Guarda le reti",
      effect: "Controlla se c'è una scuola o un'azienda. Non cambia nulla.",
      link: "Apri il rapporto",
    },
  },
  figures: {
    accounts: "Account",
    credits: "Crediti gratuiti usati",
    cost: "Costo per noi",
    signups: "Registrazioni quel giorno",
    signals: "Tentativi",
    networks: "Reti",
    wave: "Ondata",
  },
  tables: {
    networks: "Reti",
    limit: "Limite",
    count: "Tentativi",
  },
  over: {
    subject: "Risolto: {{subject}}",
    wave: "Non si sono aggiunti altri account. Alla fine {{count}} account hanno usato {{credits}} crediti gratuiti, che ci sono costati {{cost}}.",
    limits: "I tentativi sono finiti. Non c'è più niente da fare.",
  },
};
