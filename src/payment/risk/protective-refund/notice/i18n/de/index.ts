import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Versandproblem",
    since: "Fall eröffnet am",
    title: "Erstattungsmails mit Problemen",
    description:
      "Kunden, denen wir zum Schutz vor Betrug Geld erstattet haben und die noch keine Nachricht bekommen haben: Mail zurückgekommen, Versand abgebrochen oder nie verschickt.",
    empty: "Alle Kunden mit Erstattung sind informiert.",
  },
  settle: {
    title: "Erstattungsmail klären",
    description:
      "Trag eine von Hand verschickte Mail ein oder schick die Standardmail noch einmal. Eine nachweislich verschickte Mail geht nie doppelt raus.",
    caseId: "Erstattungsfall",
    action: "Was ist zu tun?",
    actionHelp:
      "Zum Eintragen brauchst du die Nachrichten-ID der Mail. Beim erneuten Senden geht der Standardtext in der Sprache des Kunden raus.",
    messageId: "Nachrichten-ID",
    messageIdHelp:
      "Steht in der Antwort des Mail-Tools. Die Mail muss an diesen Kunden gegangen und darf nicht zurückgekommen sein.",
    submit: "Erledigen",
    done: "Die Erstattungsmail ist erledigt.",
    queued:
      "Das Versandlimit des Mailanbieters ist erreicht. Die Mail geht beim nächsten Lauf raus, spätestens in 30 Minuten.",
  },
  problem: {
    bounced: "Mail zurückgekommen",
    abandoned: "Versand abgebrochen",
    notSent: "Nie verschickt",
    unfinished: "Erstattung nicht abgeschlossen",
  },
  action: {
    record: "Von Hand verschickte Mail eintragen",
    resend: "Standardmail erneut senden",
  },
  errors: {
    forbidden: "Nur für Administratoren.",
    missing: "Für diesen Fall ist keine Erstattungsmail offen.",
    noMail:
      "Es gibt keine zugestellte Mail mit dieser Nachrichten-ID an diesen Kunden.",
    conflict: "Diese Mail wurde inzwischen verschickt oder erledigt.",
    alreadySent:
      "Diese Mail ist als verschickt verzeichnet. Trag sie stattdessen mit ihrer Nachrichten-ID ein.",
    ownText:
      "Der Standardtext passt nicht: Wir haben nicht jede Zahlung in diesem Fall selbst erstattet. Schreib dem Kunden und trag die Mail danach ein.",
    unconfirmed:
      "Der Mailserver hat den Versand nicht bestätigt. Sieh im Fehlerprotokoll nach, bevor du es noch einmal versuchst.",
    failed: "Die Erstattungsmail konnte nicht bearbeitet werden.",
  },
};
