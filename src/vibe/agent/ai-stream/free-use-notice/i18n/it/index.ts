import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Troppo traffico in questo momento",
    today: "Oggi c'è troppo traffico",
    share: "Hai usato la tua quota gratuita di oggi",
    shareSmall: "La tua quota gratuita di oggi non basta più",
    running: "Stiamo ancora rispondendo al messaggio precedente",
    open: "La chat gratuita è di nuovo aperta",
    openShare: "Hai una nuova quota gratuita",
  },
  reason: {
    now: "In questo momento gli utenti gratuiti sono più di quanti possiamo servirne.",
    day: "Oggi sono arrivate più persone di quante possiamo servirne gratis.",
    sameForAll: "Vale per tutti.",
    sameForReturning: "Aspetta chiunque abbia già chattato qui.",
    sameForOthers: "Non dipende da te: aspettano anche altri.",
    modelsChat:
      "La chat gratuita con i modelli più grandi è in pausa per tutti.",
    modelsAny: "L'uso gratuito dei modelli più grandi è in pausa per tutti.",
    shareWhy: "L'uso gratuito ha una quota al giorno, così ce n'è per molti.",
    deviceWhy:
      "La chat gratuita ha una quota al giorno per ogni dispositivo e rete.",
    runningWhy:
      "Questa risposta sta usando il resto dei tuoi crediti gratuiti. Quando è finita, puoi inviare questo messaggio.",
    wasPaused: "Era in pausa per il troppo traffico.",
  },
  credits: {
    none: "A parte questo, non hai più crediti gratuiti per questo mese.",
    renewed: "Nello stesso momento si rinnovano i tuoi crediti gratuiti.",
    keep: "I tuoi {{balance}} crediti gratuiti restano per i prossimi giorni.",
    keepUnknown:
      "Il resto dei tuoi crediti gratuiti resta per i prossimi giorni.",
  },
  when: {
    again: "Riapre {{when}}.",
    latest: "Puoi continuare al più tardi {{when}}.",
    soon: "tra meno di un minuto",
    todayAt: "oggi alle {{time}}",
    tomorrowAt: "domani alle {{time}}",
    dateAt: "il {{date}} alle {{time}}",
  },
  action: {
    sendNow: "Invia il mio messaggio",
    autoSend: "Invia poi il mio messaggio",
    keepOpen: "Tieni aperta questa pagina",
    sending: "Invio del tuo messaggio in corso.",
    skip: "Senza attese: {{plan}}, {{price}}/mese",
    signUp: "Iscriviti gratis",
    account: "{{credits}} crediti al mese e la chat resta",
    tryModel: "Continua con {{model}}",
    notify: "Avvisami via email",
    booked: "Fatto. Ti scriviamo {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Molto traffico: in pausa",
};
