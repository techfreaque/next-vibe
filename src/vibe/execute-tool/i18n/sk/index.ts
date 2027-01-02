import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Vybrať koncový bod…",
    searchEndpoints: "Hľadať koncové body…",
    value: "{{value}}",
  },
  unreadValue: "Nástroj túto hodnotu neprijíma.",
  uncheckedValue:
    "Tento nástroj beží na inej inštancii. Len ona vie, či túto hodnotu prijme.",
  errors: {
    rawResponseOnly:
      "{{toolName}} odpovedá prúdom údajov alebo súborom a nedá sa spustiť ako volanie nástroja. Pošlite požiadavku na {{path}}.",
    toolCatalogMiss:
      "Nástroj „{{toolName}}“ sa nenašiel. Použi {{toolHelp}} na vyhľadanie registrovaného názvu nástroja a skús to znova.",
    toolCatalogMissWithTools:
      "Nástroj s názvom „{{toolName}}“ neexistuje. Použiť môžeš: {{tools}}. Ďalšie nájdeš cez {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery:
      "Nástroj s názvom „{{toolName}}“ neexistuje.",
    toolCatalogMissWithAvailableTools:
      "Nástroj s názvom „{{toolName}}“ neexistuje. Použiť môžeš: {{tools}}.",
    toolCatalogMissWithArguments:
      "Do toolName zadaj iba presný zaregistrovaný názov. Argumenty vlož do input ako objekt JSON. Názov a polia si v prípade potreby vyhľadaj pomocou {{toolHelp}}.",
    toolCatalogMissReadAlias:
      "Nástroj „{{toolName}}“ neexistuje. Registrovaný nástroj na čítanie je „{{suggestedTool}}“.",
    toolCatalogMissGluedAlias:
      "Nástroj „{{toolName}}“ neexistuje. Názov začína registrovaným nástrojom „{{suggestedTool}}“, za ním je text navyše. Zavolaj „{{suggestedTool}}“.",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} nedostal žiadny zo svojich argumentov. Neznáme: {{unknownKeys}}. Očakávané: {{expectedKeys}}.",
      dropped:
        "{{error}} Neznáme argumenty boli zahodené: {{unknownKeys}}. Očakávané: {{expectedKeys}}.",
    },
  },
};
