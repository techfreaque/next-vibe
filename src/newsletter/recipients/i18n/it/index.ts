import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Destinatari della newsletter",
  description:
    "Questi indirizzi sono verificati e hanno dato il consenso a ricevere la newsletter.",
  search: "Cerca per indirizzo email",
  loading: "Caricamento destinatari…",
  total: "Indirizzi con consenso: {{total}}",
  matches: "{{matches}} di {{total}} indirizzi con consenso",
  empty: "Nessun indirizzo ha ancora dato il consenso.",
  noMatches: "Nessun indirizzo corrispondente",
  failed: "Impossibile caricare i destinatari. Riprova.",
};
