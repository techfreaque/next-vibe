import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Chiedi sempre prima",
  description:
    "Scegli gli strumenti che l’IA può usare solo dopo il sì di una persona. Nessuno può disattivarlo per sé.",
  how: "L’IA mostra cosa vuole fare e aspetta che qualcuno consenta o rifiuti. Se lavora in background, la richiesta aspetta nella sua chat e la persona riceve una notifica.",
  schedules:
    "Uno strumento programmato da qualcuno senza l’IA parte in orario e non chiede.",
  add: {
    title: "Aggiungi un altro strumento",
    label: "Strumento",
    search: "Cerca strumenti",
    placeholder: "Scegli uno strumento",
  },
  list: {
    otherAsks: "{{app}}. L’IA chiede prima di ogni esecuzione.",
    title: "Quali strumenti chiedono prima",
    hint: "Se è attivo, lo strumento aspetta un sì da chiunque lo usi. Ogni modifica vale subito.",
    asks: "{{tool}} chiede sempre prima",
    empty: "Ancora nessuno strumento nell’elenco",
    everyone: "Tutti",
    who: "A chi si chiede prima di avviare {{tool}}",
    gone: "Questo strumento non esiste più",
  },
  save: {
    title: "Salva uno strumento che chiede sempre",
    description:
      "Fai in modo che uno strumento chieda prima, a tutti o ad alcuni ruoli, oppure toglilo dall’elenco.",
    tool: "Nome dello strumento",
    asks: "Se chiede sempre prima",
    roles: "A chi chiede. Vuoto significa a tutti.",
  },
  saved: "Salvato. Vale dal prossimo uso di uno strumento.",
  refused:
    "Qui {{tool}} parte solo dopo il sì di una persona, e in questo punto nessuno può rispondere. Avvialo da una chat, dove compare la richiesta.",
  refusedUnwatched:
    "{{tool}} ha bisogno del sì di una persona e nessuno sta seguendo questa esecuzione, quindi non è partito. Usalo in una chat, dove compare la richiesta. Per un’attività programmata o in background una persona può permetterlo prima, inserendolo tra gli strumenti consentiti. Un’IA non può dare questo permesso.",
  unread:
    "Non è stato possibile leggere l’elenco degli strumenti che chiedono sempre, quindi {{tool}} non è partito. Riprova tra poco.",
  errors: {
    unknownTool: "Non esiste uno strumento chiamato {{tool}}.",
    adminsOnly: "Solo gli amministratori possono modificarlo.",
    failed: "Non ha funzionato. Riprova.",
    invalid: "Scegli uno strumento dall’elenco.",
  },
  tools: {
    messenger_send_POST: {
      name: "Inviare una mail o un messaggio",
      asks: "L’IA chiede prima che arrivi al destinatario.",
    },
    "support-ticket-admin-reply": {
      name: "Rispondere a una richiesta di assistenza",
      asks: "L’IA chiede prima che il cliente riceva la risposta.",
    },
    "outreach-send-batch": {
      name: "Inviare mail a più contatti",
      asks: "L’IA chiede prima che le mail partano.",
    },
    "x-post": {
      name: "Pubblicare su X",
      asks: "L’IA chiede prima che il post sia visibile.",
    },
    "skill-publish": {
      name: "Pubblicare una skill",
      asks: "L’IA chiede prima che altri possano vederla e usarla.",
    },
    "invoice-refund": {
      name: "Rimborsare una fattura",
      asks: "L’IA chiede prima di restituire il denaro.",
    },
    "payment-batch-approve": {
      name: "Approvare pagamenti",
      asks: "L’IA chiede prima di approvare un elenco di pagamenti.",
    },
    "user-delete": {
      name: "Eliminare un account",
      asks: "L’IA chiede prima che l’account di una persona sparisca.",
    },
    "cortex-delete": {
      name: "Eliminare file",
      asks: "L’IA chiede prima di spostare qualcosa nel cestino.",
    },
    "cortex-exec": {
      name: "Eseguire comandi su un server",
      asks: "L’IA chiede prima di fare qualcosa su una macchina collegata.",
    },
  },
};
