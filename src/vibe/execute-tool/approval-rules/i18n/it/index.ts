import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Chiedi sempre prima",
  description:
    "Scegli gli strumenti che l’IA può usare solo dopo il sì di una persona. Nessuno può disattivarlo per sé.",
  how: "L’IA mostra cosa vuole fare e aspetta che qualcuno consenta o rifiuti. Se lavora in background, la richiesta aspetta nella sua chat e la persona riceve una notifica.",
  schedules:
    "Uno strumento programmato da qualcuno senza l’IA parte in orario e non chiede.",
  add: {
    title: "Aggiungi uno strumento",
    label: "Strumento",
    search: "Cerca strumenti",
    placeholder: "Scegli uno strumento",
  },
  list: {
    title: "Questi strumenti chiedono sempre",
    empty: "Ancora nessuno strumento nell’elenco",
    emptyHint:
      "Ognuno decide nella propria chat quali strumenti chiedono prima. Aggiungine uno qui sopra e chiederà a tutti.",
    everyone: "Tutti",
    who: "A chi si chiede prima di avviare {{tool}}",
    remove: "Togli {{tool}} dall’elenco",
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
  unread:
    "Non è stato possibile leggere l’elenco degli strumenti che chiedono sempre, quindi {{tool}} non è partito. Riprova tra poco.",
  errors: {
    unknownTool: "Non esiste uno strumento chiamato {{tool}}.",
    adminsOnly: "Solo gli amministratori possono modificarlo.",
    failed: "Non ha funzionato. Riprova.",
    invalid: "Scegli uno strumento dall’elenco.",
  },
};
