import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  own: {
    add: "Person hinzufügen",
    hint: "Personen, für die andere Beträge gelten.",
    title: "Eigene Limits",
  },
  tag: "Limits",
  enums: {
    window: { day: "Tag", week: "Woche", month: "Monat" },
    mode: { buy: "Credits kaufen", ask: "Administrator fragen" },
    source: { default: "Standard", own: "Eigenes Limit", none: "Kein Limit" },
    requestStatus: {
      open: "Offen",
      approved: "Genehmigt",
      declined: "Abgelehnt",
    },
  },
  refused: {
    day: {
      reached:
        "Dein Tageslimit von {{limit}} Credits ist aufgebraucht. Es beginnt neu: {{resetsAt}}.",
      tooLittle:
        "Dafür brauchst du mindestens {{needed}} Credits. Von deinem Tageslimit von {{limit}} Credits sind noch {{left}} übrig. Es beginnt neu: {{resetsAt}}.",
    },
    week: {
      reached:
        "Dein Wochenlimit von {{limit}} Credits ist aufgebraucht. Es beginnt neu: {{resetsAt}}.",
      tooLittle:
        "Dafür brauchst du mindestens {{needed}} Credits. Von deinem Wochenlimit von {{limit}} Credits sind noch {{left}} übrig. Es beginnt neu: {{resetsAt}}.",
    },
    month: {
      reached:
        "Dein Monatslimit von {{limit}} Credits ist aufgebraucht. Es beginnt neu: {{resetsAt}}.",
      tooLittle:
        "Dafür brauchst du mindestens {{needed}} Credits. Von deinem Monatslimit von {{limit}} Credits sind noch {{left}} übrig. Es beginnt neu: {{resetsAt}}.",
    },
    ask: "Du brauchst jetzt mehr? Bitte um ein höheres Limit: {{url}}",
    contact: "Ein Administrator kann dein Limit erhöhen.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Prüfe die markierten Felder und versuche es noch einmal.",
    network: "Keine Verbindung. Versuche es noch einmal.",
    unauthorized: "Melde dich an, um fortzufahren.",
    forbidden: "Das können nur Administratoren.",
    notFound: "Diese Person oder Anfrage gibt es nicht mehr.",
    server:
      "Das hat nicht geklappt. Es wurde nichts geändert. Versuche es noch einmal.",
    unsaved: "Speichere oder verwirf zuerst deine Änderungen.",
    conflict: "Das wurde inzwischen geändert. Lade die Seite neu.",
    amountMissing:
      "Gib für das eigene Limit einen Betrag ein oder wähle etwas anderes.",
    alreadyOpen:
      "Du hast schon eine offene Anfrage. Du bekommst eine Mail, sobald darüber entschieden ist.",
    alreadyDecided: "Über diese Anfrage wurde schon entschieden.",
    notHigher: "Gib mehr als dein jetziges Limit von {{limit}} Credits ein.",
    noLimitSet: "Für diesen Zeitraum hast du kein Limit.",
    onlyAsk:
      "Auf dieser Plattform kauft man Credits. Anfragen gibt es hier nicht.",
    locked: "Diese Plattform verkauft Credits. Limits gibt es hier nicht.",
  },
  fields: {
    mode: "Wenn jemand sein Limit erreicht",
    timeZone: "Zeitzone",
    day: "Credits pro Tag",
    week: "Credits pro Woche",
    month: "Credits pro Monat",
    limits: "Limits",
    locked: "Fest",
    openRequests: "Offene Anfragen",
    user: "Person",
    userId: "Person",
    userIdHint: "Wessen Limits du sehen willst",
    daySource: "Limit pro Tag",
    weekSource: "Limit pro Woche",
    monthSource: "Limit pro Monat",
    decision: "Entscheidung",
    requestId: "Anfrage",
    note: "Antwort an die Person (optional)",
    window: "Welches Limit?",
    amount: "Neues Limit in Credits",
    reason: "Wofür brauchst du es?",
    request: "Anfrage",
    exempt: "Ohne Limit",
    applied: "Angewendet",
  },
  settings: {
    title: "Limits",
    description:
      "Wie viele Credits jede Person pro Tag, Woche und Monat verbrauchen darf und was am Limit passiert.",
    changeTitle: "Limits ändern",
    changeDescription:
      "Lege fest, mit welchen Limits alle starten. Ein weggelassener Betrag bleibt, null heißt kein Limit.",
    buyHint:
      "Alle sehen Preise und Pakete und kaufen Credits selbst. Ein Limit von hier gilt trotzdem.",
    askHint:
      "Preise und Pakete verschwinden. Alle verbrauchen die Credits ihrer Limits und bitten dich um mehr. Du bekommst eine Mail.",
    changeMode: "Unter Module ändern",
    everybody: "Limits für alle",
    everybodyHint:
      "Setze eins, zwei oder alle drei. Ein leeres Feld heißt: kein Limit. Das erste erreichte Limit stoppt die nächste Anfrage, eine laufende Antwort wird immer fertig. 1 Credit steht für {{creditValue}}.",
    openEnd:
      "Ohne Limit können alle auf deine Kosten so viel verbrauchen, wie sie wollen.",
    startsDay: "Beginnt jeden Tag um 00:00 Uhr",
    startsWeek: "Beginnt am Montag um 00:00 Uhr",
    startsMonth: "Beginnt am 1. um 00:00 Uhr",
    timeZoneUnset:
      "Bis du speicherst, gilt UTC: Der Tag beginnt um 00:00 Uhr UTC.",
    timeZoneHint:
      "Um Mitternacht in dieser Zeitzone beginnen Tag, Woche und Monat neu.",
    save: "Limits speichern",
    saveNext: "Speichern und weiter",
    back: "Zurück",
    chooseTimeZone: "Zeitzone wählen",
    saved: "Gespeichert. Die Limits gelten ab der nächsten Anfrage.",
  },
  user: {
    change: "Limit ändern",
    account: "Konto öffnen",
    title: "Limits",
    description: "Was diese Person verbraucht hat und verbrauchen darf.",
    changeTitle: "Limits einer Person ändern",
    changeDescription:
      "Gib einer Person ein eigenes Limit pro Tag, Woche oder Monat oder entscheide über ihre offene Anfrage.",
    used: "{{used}} von {{limit}} Credits verbraucht",
    usedNoLimit: "{{used}} Credits verbraucht, kein Limit",
    resets: "Beginnt neu: {{at}}",
    defaultOf: "Standard: {{limit}}",
    defaultNone: "Standard: kein Limit",
    exempt: "Für Administratoren gilt kein Limit.",
    save: "Limits speichern",
    saved: "Gespeichert. Die Limits gelten ab der nächsten Anfrage.",
  },
  request: {
    asksDay: "{{name}} bittet um {{amount}} Credits pro Tag",
    asksWeek: "{{name}} bittet um {{amount}} Credits pro Woche",
    asksMonth: "{{name}} bittet um {{amount}} Credits pro Monat",
    approve: "Dieses Limit setzen",
    decline: "Ablehnen",
    decided: "Entschieden. {{name}} bekommt eine Mail.",
  },
  requests: {
    title: "Limit-Anfragen",
    description:
      "Wer um ein höheres Limit bittet. Die älteste Anfrage steht oben.",
    empty: "Keine offenen Anfragen",
    emptyHint: "Neue Anfragen stehen hier und kommen per Mail.",
    open: "Entscheiden",
  },
  mine: {
    title: "Deine Limits",
    description: "Was du verbraucht hast und wann es neu beginnt.",
    unlimited: "Du hast kein Limit.",
    exempt: "Du bist Administrator. Für dich gilt kein Limit.",
    notEnough: "Dafür reichen die Credits in deinen Limits nicht.",
    formTitle: "Höheres Limit anfragen",
    postDescription: "Bitte die Administratoren um ein höheres Limit.",
    submit: "Anfrage senden",
    waitingDay:
      "Du hast um {{amount}} Credits pro Tag gebeten. Du bekommst eine Mail, sobald darüber entschieden ist.",
    waitingWeek:
      "Du hast um {{amount}} Credits pro Woche gebeten. Du bekommst eine Mail, sobald darüber entschieden ist.",
    waitingMonth:
      "Du hast um {{amount}} Credits pro Monat gebeten. Du bekommst eine Mail, sobald darüber entschieden ist.",
    lastDeclined: "Deine letzte Anfrage wurde abgelehnt.",
    lastApproved: "Deine letzte Anfrage wurde genehmigt.",
    contact: "Ein Administrator kann deine Limits erhöhen.",
  },
  success: {
    title: "Fertig",
    description: "Die Limits sind aktuell.",
    sent: "Anfrage gesendet",
    sentHint: "Du bekommst eine Mail, sobald darüber entschieden ist.",
  },
  mail: {
    requestSubject: "{{name}} bittet um ein höheres Limit",
    reason: "Grund",
    usage: "Verbrauch und Limits",
    window: "Zeitraum",
    used: "Verbraucht",
    limit: "Limit",
    requestButton: "Limit setzen oder ablehnen",
    approvedSubjectDay: "Du kannst jetzt {{amount}} Credits pro Tag nutzen",
    approvedSubjectWeek: "Du kannst jetzt {{amount}} Credits pro Woche nutzen",
    approvedSubjectMonth: "Du kannst jetzt {{amount}} Credits pro Monat nutzen",
    approvedNone: "Dein Limit ist aufgehoben",
    declinedSubject: "Dein Limit bleibt, wie es ist",
    greeting: "Hallo {{name}},",
    approvedBody: "dein neues Limit gilt ab sofort.",
    declinedBody: "ein Administrator hat deine Anfrage abgelehnt.",
    noteTitle: "Die Antwort:",
    answerButton: "Deine Limits ansehen",
  },
};
