import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Problema di consegna",
    since: "Apertura della pratica",
    title: "Avvisi di rimborso con problemi",
    description:
      "Clienti rimborsati per proteggerli dalle frodi che non hanno ancora ricevuto l'avviso: e-mail respinta, invio interrotto o mai partito.",
    empty: "Tutti i clienti rimborsati sono stati avvisati.",
  },
  settle: {
    title: "Sistema un avviso di rimborso",
    description:
      "Registra un'e-mail inviata a mano o invia di nuovo l'avviso standard. Un avviso già partito non viene mai inviato due volte.",
    caseId: "Caso di rimborso",
    action: "Cosa fare",
    actionHelp:
      "Per registrare serve l'ID dell'e-mail inviata. Il nuovo invio usa il testo standard nella lingua del cliente.",
    messageId: "ID del messaggio",
    messageIdHelp:
      "Lo trovi nella risposta dello strumento e-mail. Il messaggio deve essere andato a questo cliente e non essere stato respinto.",
    submit: "Conferma",
    done: "L'avviso è sistemato.",
    queued:
      "Il limite del provider e-mail è stato raggiunto. L'avviso parte alla prossima esecuzione, entro 30 minuti.",
  },
  problem: {
    bounced: "E-mail respinta",
    abandoned: "Invio interrotto",
    notSent: "Mai inviato",
    unfinished: "Rimborso non concluso",
  },
  action: {
    record: "Registra un'e-mail inviata a mano",
    resend: "Invia di nuovo l'avviso standard",
  },
  errors: {
    forbidden: "Serve l'accesso da amministratore.",
    missing: "Questo caso non ha avvisi in sospeso.",
    noMail: "Nessuna e-mail consegnata a questo cliente con questo ID.",
    conflict: "Nel frattempo l'avviso è stato inviato o sistemato.",
    alreadySent: "Questa e-mail risulta già inviata. Registrala con il suo ID.",
    ownText:
      "Il testo standard non va bene: non tutti i pagamenti di questo caso sono stati rimborsati da noi. Scrivi al cliente, poi registra l'e-mail.",
    unconfirmed:
      "Il server di posta non ha confermato l'invio. Controlla il registro errori prima di riprovare.",
    failed: "Non è stato possibile gestire l'avviso di rimborso.",
  },
};
