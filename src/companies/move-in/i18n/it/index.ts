import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Trasloco: importa i tuoi dati",
  titleShort: "Trasloco",
  description:
    "Porta clienti, fornitori e prodotti da lexoffice, sevdesk o da un elenco Excel. Vedi ogni riga prima che venga salvata.",
  company: "Azienda",
  kind: "Cosa contiene il file?",
  file: "Scegli file",
  fileHint:
    "CSV o Excel, fino a 2 MB. La prima riga contiene i nomi delle colonne.",
  check: "Controlla file",
  apply: "Salva ora",
  saved: "{{count}} salvati",
  found: "Righe pronte da salvare: {{count}}",
  summary: "Già presenti: {{exists}}. Con errori: {{errors}}.",
  ignored: "Non importato: {{columns}}",
  history: "Importazioni precedenti",
  historyDescription: "Ogni importazione e come annullarla.",
  noHistory: "Ancora nessuna importazione.",
  undo: "Annulla importazione",
  undoDescription:
    "Elimina ciò che questa importazione ha creato. Quello già usato su un documento viene archiviato.",
  undone: "Annullata",
  undoResult: "Eliminati: {{removed}}. Archiviati perché in uso: {{kept}}.",
  removed: "Eliminati",
  kept: "Archiviati",
  kinds: {
    customers: "Clienti",
    suppliers: "Fornitori",
    products: "Prodotti",
  },
  statuses: {
    ready: "pronta",
    created: "salvata",
    exists: "già presente",
    error: "errore",
  },
  rows: {
    noName: "In questa riga manca il nome.",
    country: "Paese sconosciuto «{{value}}». Usa il codice, per esempio DE.",
    price: "«{{value}}» non è un prezzo.",
    taxRate: "«{{value}}» non è un'aliquota.",
    tooLong: "Il nome supera i 255 caratteri.",
  },
  errors: {
    file: "Il file non è leggibile. Scegli un CSV o Excel fino a 2 MB con i nomi delle colonne nella prima riga, come Firma o Name.",
    rows: "Il file deve avere da 1 a {{max}} righe.",
    forbidden: "Non puoi importare per questa azienda.",
    notFound: "Questa importazione non esiste più.",
    conflict: "Questa importazione è già stata annullata.",
    server: "Importazione non riuscita. Nient'altro è stato salvato.",
  },
};
