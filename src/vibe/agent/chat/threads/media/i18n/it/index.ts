import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "File della conversazione",
  description:
    "Ritrova immagini, video, audio ed effetti sonori generati in questa conversazione. I file più recenti compaiono per primi. Per i precedenti, passa nextCursor in cursor.",
  threadId: "ID conversazione",
  threadIdDescription:
    "Lascia vuoto per questa conversazione. Per vedere i file di un’altra conversazione a cui hai accesso, inserisci il suo ID.",
  type: "Tipo di file",
  cursor: "Cursore di pagina",
  limit: "File per pagina",
  rootFolderId: "Cartella principale",
  url: "URL del file",
  model: "Modello",
  promptSummary: "Sintesi del prompt",
  messageId: "ID messaggio",
  createdAt: "Creato il",
  credits: "Crediti",
  empty: "Nessun file generato corrisponde alla selezione.",
  older: "File precedenti",
  open: "Apri file",
  success: "File caricati",
  validation: "Controlla l’ID della conversazione e i parametri della pagina.",
  unauthorized: "Accedi per aprire questa conversazione.",
  forbidden: "Non hai accesso a questa conversazione.",
  notFound: "Conversazione non trovata.",
  server: "Impossibile caricare i file generati.",
  network: "Verifica la connessione e riprova.",
  image: "Immagini",
  video: "Video",
  audio: "Audio",
  sound: "Effetti sonori",
};
