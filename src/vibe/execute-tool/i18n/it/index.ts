import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Seleziona l'endpoint...",
    searchEndpoints: "Ricerca di punti...",
    value: "{{value}}",
  },
  unreadValue: "Lo strumento non accetta questo valore.",
  uncheckedValue:
    "Questo strumento gira su un'altra istanza. Solo lei può dire se accetta questo valore.",
  errors: {
    rawResponseOnly:
      "{{toolName}} risponde con un flusso o un file e non funziona come chiamata a uno strumento. Invia la richiesta a {{path}}.",
    toolCatalogMiss:
      "Lo strumento «{{toolName}}» non è stato trovato. Usa {{toolHelp}} per trovare il nome registrato dello strumento e riprova.",
    toolCatalogMissWithTools:
      "Non esiste uno strumento chiamato «{{toolName}}». Puoi usare: {{tools}}. Per trovarne altri usa {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery:
      "Non esiste uno strumento chiamato «{{toolName}}».",
    toolCatalogMissWithAvailableTools:
      "Non esiste uno strumento chiamato «{{toolName}}». Puoi usare: {{tools}}.",
    toolCatalogMissWithArguments:
      "In toolName inserisci solo il nome registrato esatto. Passa gli argomenti come oggetto JSON in input. Usa {{toolHelp}} per trovare il nome e i campi se necessario.",
    toolCatalogMissReadAlias:
      "Lo strumento «{{toolName}}» non esiste. Lo strumento di lettura registrato è «{{suggestedTool}}».",
    toolCatalogMissGluedAlias:
      "Lo strumento «{{toolName}}» non esiste. Il nome inizia con lo strumento registrato «{{suggestedTool}}» seguito da testo in più. Chiama «{{suggestedTool}}».",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} non ha ricevuto nessuno dei suoi argomenti. Sconosciuti: {{unknownKeys}}. Attesi: {{expectedKeys}}.",
      dropped:
        "{{error}} Argomenti sconosciuti scartati: {{unknownKeys}}. Attesi: {{expectedKeys}}.",
    },
  },
};
