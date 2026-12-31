import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  own: {
    add: "Aggiungi persona",
    hint: "Persone per cui valgono altri importi.",
    title: "Limiti individuali",
  },
  tag: "Limiti",
  enums: {
    window: { day: "Giorno", week: "Settimana", month: "Mese" },
    mode: { buy: "Comprare crediti", ask: "Chiedere a un amministratore" },
    source: {
      default: "Predefinito",
      own: "Limite proprio",
      none: "Nessun limite",
    },
    requestStatus: {
      open: "In attesa",
      approved: "Approvata",
      declined: "Rifiutata",
    },
  },
  refused: {
    day: {
      reached:
        "Il tuo limite giornaliero di {{limit}} crediti è esaurito. Riparte: {{resetsAt}}.",
      tooLittle:
        "Servono almeno {{needed}} crediti. Del tuo limite giornaliero di {{limit}} crediti ne restano {{left}}. Riparte: {{resetsAt}}.",
    },
    week: {
      reached:
        "Il tuo limite settimanale di {{limit}} crediti è esaurito. Riparte: {{resetsAt}}.",
      tooLittle:
        "Servono almeno {{needed}} crediti. Del tuo limite settimanale di {{limit}} crediti ne restano {{left}}. Riparte: {{resetsAt}}.",
    },
    month: {
      reached:
        "Il tuo limite mensile di {{limit}} crediti è esaurito. Riparte: {{resetsAt}}.",
      tooLittle:
        "Servono almeno {{needed}} crediti. Del tuo limite mensile di {{limit}} crediti ne restano {{left}}. Riparte: {{resetsAt}}.",
    },
    ask: "Ti serve di più adesso? Chiedi un limite più alto: {{url}}",
    contact: "Un amministratore può alzare il tuo limite.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Controlla i campi segnalati e riprova.",
    network: "Nessuna connessione. Riprova.",
    unauthorized: "Accedi per continuare.",
    forbidden: "Solo gli amministratori possono farlo.",
    notFound: "Questa persona o richiesta non esiste più.",
    server: "Non ha funzionato. Non è cambiato nulla. Riprova.",
    unsaved: "Prima salva o annulla le modifiche.",
    conflict: "Nel frattempo è cambiato. Ricarica la pagina.",
    amountMissing:
      "Inserisci un importo per il limite proprio o scegli un'altra opzione.",
    alreadyOpen:
      "Hai già una richiesta in attesa. Ricevi una mail quando viene decisa.",
    alreadyDecided: "Questa richiesta è già stata decisa.",
    notHigher: "Inserisci più del tuo limite attuale di {{limit}} crediti.",
    noLimitSet: "Per questo periodo non hai limiti.",
    onlyAsk:
      "Su questa piattaforma i crediti si comprano. Non c'è nulla da chiedere.",
    locked: "Questa piattaforma vende crediti. Qui non si impostano limiti.",
  },
  fields: {
    mode: "Quando qualcuno raggiunge il limite",
    timeZone: "Fuso orario",
    day: "Crediti al giorno",
    week: "Crediti a settimana",
    month: "Crediti al mese",
    limits: "Limiti",
    locked: "Fisso",
    openRequests: "Richieste in attesa",
    user: "Persona",
    userId: "Persona",
    userIdHint: "Di chi vuoi vedere i limiti",
    daySource: "Limite al giorno",
    weekSource: "Limite a settimana",
    monthSource: "Limite al mese",
    decision: "Decisione",
    requestId: "Richiesta",
    note: "Risposta alla persona (facoltativa)",
    window: "Quale limite?",
    amount: "Nuovo limite in crediti",
    reason: "A cosa ti serve?",
    request: "Richiesta",
    exempt: "Senza limite",
    applied: "Applicato",
  },
  settings: {
    title: "Limiti",
    description:
      "Quanti crediti può usare ogni persona al giorno, a settimana e al mese, e cosa succede al limite.",
    changeTitle: "Modifica i limiti",
    changeDescription:
      "Imposta i limiti con cui tutti iniziano. Un importo omesso resta com'è, null significa nessun limite.",
    buyHint:
      "Tutti vedono prezzi e piani e comprano crediti da soli. Un limite impostato qui vale comunque.",
    askHint:
      "Prezzi e piani spariscono. Tutti usano i crediti dei propri limiti e ne chiedono altri a te. Ricevi una mail.",
    changeMode: "Cambia in Moduli",
    everybody: "Limiti per tutti",
    everybodyHint:
      "Imposta uno, due o tutti e tre. Un campo vuoto significa nessun limite. Il primo raggiunto ferma la richiesta successiva, una risposta in corso finisce sempre. 1 credito vale {{creditValue}}.",
    openEnd: "Senza limite ognuno può consumare a tue spese quanto vuole.",
    startsDay: "Inizia ogni giorno alle 00:00",
    startsWeek: "Inizia il lunedì alle 00:00",
    startsMonth: "Inizia il 1° alle 00:00",
    timeZoneUnset:
      "Finché non salvi vale UTC: il giorno inizia alle 00:00 UTC.",
    timeZoneHint:
      "A mezzanotte in questo fuso iniziano un nuovo giorno, settimana e mese.",
    save: "Salva i limiti",
    saveNext: "Salva e continua",
    back: "Indietro",
    chooseTimeZone: "Scegli un fuso orario",
    saved: "Salvato. I limiti valgono dalla prossima richiesta.",
  },
  user: {
    change: "Cambia limite",
    account: "Apri account",
    title: "Limiti",
    description: "Quanto ha usato questa persona e quanto può usare.",
    changeTitle: "Modifica i limiti di una persona",
    changeDescription:
      "Dai a una persona un limite proprio al giorno, a settimana o al mese, oppure decidi la sua richiesta in attesa.",
    used: "{{used}} di {{limit}} crediti usati",
    usedNoLimit: "{{used}} crediti usati, nessun limite",
    resets: "Riparte: {{at}}",
    defaultOf: "Predefinito: {{limit}}",
    defaultNone: "Predefinito: nessun limite",
    exempt: "Gli amministratori non hanno limiti.",
    save: "Salva i limiti",
    saved: "Salvato. I limiti valgono dalla prossima richiesta.",
  },
  request: {
    asksDay: "{{name}} chiede {{amount}} crediti al giorno",
    asksWeek: "{{name}} chiede {{amount}} crediti a settimana",
    asksMonth: "{{name}} chiede {{amount}} crediti al mese",
    approve: "Imposta questo limite",
    decline: "Rifiuta",
    decided: "Deciso. {{name}} riceve una mail.",
  },
  requests: {
    title: "Richieste di limite",
    description: "Chi chiede un limite più alto. La più vecchia è in cima.",
    empty: "Nessuna richiesta in attesa",
    emptyHint: "Le nuove compaiono qui e ti arrivano per mail.",
    open: "Decidi",
  },
  mine: {
    title: "I tuoi limiti",
    description: "Quanto hai usato e quando riparte.",
    unlimited: "Non hai limiti.",
    exempt: "Sei amministratore. Non hai limiti.",
    notEnough: "Servono più crediti di quelli rimasti nei tuoi limiti.",
    formTitle: "Chiedi un limite più alto",
    postDescription: "Chiedi agli amministratori un limite più alto.",
    submit: "Invia la richiesta",
    waitingDay:
      "Hai chiesto {{amount}} crediti al giorno. Ricevi una mail quando viene deciso.",
    waitingWeek:
      "Hai chiesto {{amount}} crediti a settimana. Ricevi una mail quando viene deciso.",
    waitingMonth:
      "Hai chiesto {{amount}} crediti al mese. Ricevi una mail quando viene deciso.",
    lastDeclined: "La tua ultima richiesta è stata rifiutata.",
    lastApproved: "La tua ultima richiesta è stata approvata.",
    contact: "Un amministratore può alzare i tuoi limiti.",
  },
  success: {
    title: "Fatto",
    description: "I limiti sono aggiornati.",
    sent: "Richiesta inviata",
    sentHint: "Ricevi una mail quando viene deciso.",
  },
  mail: {
    requestSubject: "{{name}} chiede un limite più alto",
    reason: "Motivo",
    usage: "Consumo e limiti",
    window: "Periodo",
    used: "Usati",
    limit: "Limite",
    requestButton: "Imposta il limite o rifiuta",
    approvedSubjectDay: "Ora puoi usare {{amount}} crediti al giorno",
    approvedSubjectWeek: "Ora puoi usare {{amount}} crediti a settimana",
    approvedSubjectMonth: "Ora puoi usare {{amount}} crediti al mese",
    approvedNone: "Non hai più limiti",
    declinedSubject: "Il tuo limite resta com'è",
    greeting: "Ciao {{name}},",
    approvedBody: "il tuo nuovo limite vale da subito.",
    declinedBody: "un amministratore ha rifiutato la tua richiesta.",
    noteTitle: "La risposta:",
    answerButton: "Vedi i tuoi limiti",
  },
};
