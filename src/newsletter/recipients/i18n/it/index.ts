import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "Salva la scelta del lettore",
  email: "Indirizzo email",
  consent: "La persona ha accettato di ricevere le tue newsletter",
  preferenceHelp:
    "Spunta la casella solo se hai il suo consenso. Lasciala vuota per interrompere gli invii a questo indirizzo.",
  preferenceSaved: "Scelta salvata per {{email}}.",
  companyRequired: "Scegli prima un’azienda.",
  companyReadersUnavailable:
    "Potrai salvare le preferenze dei lettori della tua azienda al termine dell’aggiornamento della newsletter.",
  companyDescription:
    "Queste persone hanno accettato di ricevere le newsletter della tua azienda.",
  title: "Destinatari della newsletter",
  description: "Controlla chi ha accettato di ricevere la newsletter.",
  search: "Cerca per indirizzo email",
  loading: "Caricamento destinatari…",
  total: "Indirizzi con consenso: {{total}}",
  matches: "{{matches}} di {{total}} indirizzi con consenso",
  empty: "Nessun indirizzo ha ancora dato il consenso.",
  noMatches: "Nessun indirizzo corrispondente",
  failed: "Impossibile caricare i destinatari. Riprova.",
};
