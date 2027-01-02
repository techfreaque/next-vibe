import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Storie importate",
  description:
    "Segui l’indicizzazione, cerca passaggi e consulta i suggerimenti per il canone delle storie importate.",
  uploadDescription:
    "Scegli un file Markdown o di testo UTF-8 fino a 1 MiB. Inserisci il nome con l’estensione.",
  indexDescription:
    "Indicizza il prossimo gruppo di passaggi. Puoi riprendere dai file di conoscenza del progetto.",
  fields: {
    folder: "Cartella del progetto",
    file: "File della storia",
    name: "Nome del file con estensione",
    page: "Pagina",
    query: "Cerca passaggi",
    indexed: "Passaggi già indicizzati",
  },
  errors: {
    invalid:
      "Il file non contiene testo leggibile. Scegli un file UTF-8 con del testo, fino a 1 MiB.",
    invalidName:
      "Il nome deve finire in .md, .markdown o .txt. Non può iniziare con un punto né contenere virgolette, barre o due punti di seguito.",
    denied: "Devi avere il permesso di gestire il progetto.",
    missing: "Il progetto o la fonte importata non è disponibile.",
    changed:
      "La suddivisione dei passaggi è cambiata. Rimuovi e importa di nuovo la fonte per ricostruire l’indice.",
    failed: "Impossibile aggiornare l’importazione.",
  },
  ui: {
    saved: "Importazione aggiornata.",
    back: "Indietro",
    upload: "Importa storia",
    saving: "Salvataggio della storia…",
    duplicate:
      "Il progetto contiene già questi byte. I passaggi indicizzati sono stati riutilizzati.",
    progress: "{{indexed}} di {{total}} passaggi indicizzati",
    estimate: "Costo stimato dell’indicizzazione: {{credits}} crediti",
    open: "Vedi la fonte",
    continue: "Indicizza il prossimo gruppo",
    indexing: "Indicizzazione dei passaggi…",
    download: "Scarica l’originale",
    passages: "Passaggi indicizzati",
    suggestions: "Suggerimenti per il canone",
    noSuggestions:
      "Nessuna nuova annotazione in questa pagina. Proponi fatti con righe come Character: Iona: Custodisce il faro.",
    lines: "Righe {{first}}–{{last}}",
    current: "Attuale: {{value}}",
    proposed: "Suggerito: {{value}}",
    empty: "Nessuna storia importata.",
    search: "Cerca",
    noMatches: "Nessun passaggio corrisponde alla ricerca.",
    previous: "Precedente",
    next: "Successiva",
  },
};
