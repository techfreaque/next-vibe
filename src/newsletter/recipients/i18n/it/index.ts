import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Destinatari della newsletter",
  description:
    "Questa è la lista condivisa della piattaforma. Include gli indirizzi verificati che hanno accettato di ricevere la newsletter.",
  search: "Cerca per indirizzo email",
  loading: "Caricamento destinatari…",
  total: "Indirizzi con consenso: {{total}}",
  matches: "{{matches}} di {{total}} indirizzi con consenso",
  empty: "Nessun indirizzo ha ancora dato il consenso.",
  noMatches: "Nessun indirizzo corrispondente",
  failed: "Impossibile caricare i destinatari. Riprova.",
};
