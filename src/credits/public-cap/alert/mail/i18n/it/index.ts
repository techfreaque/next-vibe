import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Alcune richieste gratuite hanno atteso brevemente",
  hourClosed: "La quota gratuita dell’ora si è esaurita",
  resumed: "L’accesso gratuito è ripreso gradualmente",
  onPace:
    "Non serve intervenire. Alle {{time}} era stato usato il {{percent}} della quota giornaliera, in linea con le previsioni.",
  delayed: "Tentativi in attesa",
  previousHour: "Ora precedente: {{count}}",
  visitors: "Visitatori in attesa",
  waitOffered: "Attesa indicata",
  waitMax: "Fino a {{duration}}",
  abandoned: "Nessuna attività in chat registrata entro {{hours}} ore",
  notMeasured: "Non misurate",
  delayedByHour: "Tentativi in attesa per ora",
  peak: "Picco alle {{time}}, con {{count}} tentativi in attesa.",
  quotaUsed: "Quota gratuita usata",
  reviewPace:
    "Verifica la quota se l’accesso gratuito deve durare fino al rinnovo.",
  projection: "A questo ritmo si esaurirà verso le {{time}}.",
  monitor: "Per ora non serve intervenire.",
  closed:
    "L’accesso gratuito riprende alle {{time}}. I crediti acquistati restano disponibili.",
  pace: "Crediti all’ora",
  action: "Cosa fare",
  review:
    "Verifica la quota se occorre riaprire l’accesso gratuito prima del rinnovo.",
  zone: "Fuso orario",
  reset: "Rinnovo della quota",
  allowance: "Quota di crediti",
  report: {
    runsOut: {
      subject:
        "I crediti gratuiti finiscono verso le {{time}}, circa {{count}} persone nuove resterebbero senza risposta",
      subjectShort: "I crediti gratuiti finiscono verso le {{time}}",
      summary:
        "Alle {{now}} sono stati usati {{used}} dei {{cap}} crediti gratuiti di oggi. Al ritmo delle ultime ore il resto dura fino alle {{time}} circa, {{hours}} ore prima del rinnovo delle {{reset}}.",
      ifNothing:
        "Dalle {{time}} circa alle {{reset}} nessuno riceve risposte gratuite. Chi ha comprato non è toccato.",
    },
    usedUp: {
      subject:
        "Crediti gratuiti finiti, nessuna risposta gratuita fino alle {{reset}}",
      summary:
        "I {{cap}} crediti gratuiti di oggi erano finiti alle {{time}}. La chat gratuita riapre alle {{reset}}.",
      ifNothing:
        "La chat gratuita resta chiusa fino alle {{reset}}. Chi ha comprato non è toccato.",
    },
    solved: {
      subject: "Risolto: i crediti gratuiti bastano di nuovo",
      summary:
        "Usati {{used}} crediti gratuiti su {{cap}}. Persone nuove senza risposta quel giorno: {{count}}.",
    },
    effects: {
      without: "Persone nuove senza risposta oggi",
      waited: "Persone tornate che oggi hanno aspettato",
      people: "Persone con risposte gratuite",
      signups: "Nuovi account",
      buyers: "Crediti gratuiti usati oggi dagli acquirenti",
      all: "Tutti i crediti gratuiti di oggi, acquirenti inclusi",
      allOf: "{{total}} su {{ceiling}} al massimo",
      cost: "Costo dei crediti gratuiti",
      newPerHour: "Persone nuove servite all’ora",
    },
    cause: {
      people: "Più persone di ieri a quest’ora: {{now}} invece di {{before}}.",
      use: "Ognuno usa più di ieri: {{now}} crediti invece di {{before}}.",
      cap: "Persone e uso sono come ieri. {{cap}} crediti al giorno non bastano.",
      unknown: "Non c’è un uso di ieri con cui confrontare.",
      group: "{{name}}: {{now}} crediti, ieri {{before}}",
    },
    raise: {
      title: "Portare i crediti gratuiti a {{cap}} al giorno",
      effect:
        "Vale subito e resta fino alla prossima modifica. Costa al massimo {{usd}} in più al giorno.",
      enough: "Al ritmo attuale basta fino al rinnovo.",
      short:
        "Anche così finiscono verso le {{time}}. Oltre {{limit}} serve il sì del titolare.",
      link: "Cambia la quantità",
    },
    waves: {
      title: "Controllare se i nuovi account sono persone vere",
      effect:
        "Oggi {{now}} nuovi account, ieri {{before}}. Mostra le ondate di iscrizioni degli ultimi 2 giorni e non cambia nulla.",
      link: "Ondate di iscrizioni",
    },
    look: {
      title: "Vedere chi usa i crediti gratuiti",
      effect: "Mostra i numeri di oggi e non cambia nulla.",
    },
  },
};
