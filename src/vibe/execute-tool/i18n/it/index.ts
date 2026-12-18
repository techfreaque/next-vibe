import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Seleziona l'endpoint...",
    searchEndpoints: "Ricerca di punti...",
    value: "{{value}}",
  },
  errors: {
    toolCatalogMiss:
      "Lo strumento «{{toolName}}» non è stato trovato. Usa {{toolHelp}} per trovare il nome registrato dello strumento e riprova.",
    toolCatalogMissReadAlias:
      "Lo strumento «{{toolName}}» non esiste. Lo strumento di lettura registrato è «{{suggestedTool}}».",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} non ha ricevuto nessuno dei suoi argomenti. Sconosciuti: {{unknownKeys}}. Attesi: {{expectedKeys}}.",
      dropped:
        "{{error}} Argomenti sconosciuti scartati: {{unknownKeys}}. Attesi: {{expectedKeys}}.",
    },
  },
};
