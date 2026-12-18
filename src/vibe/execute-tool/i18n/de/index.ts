import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Endpunkt auswählen...",
    searchEndpoints: "Endpunkte suchen...",
    value: "{{value}}",
  },
  errors: {
    toolCatalogMiss:
      "Das Tool „{{toolName}}“ wurde nicht gefunden. Suche mit {{toolHelp}} den registrierten Tool-Namen und versuche es erneut.",
    toolCatalogMissReadAlias:
      "Das Tool „{{toolName}}“ gibt es nicht. Das registrierte Lese-Tool heißt „{{suggestedTool}}“.",
    toolCatalogMissGluedAlias:
      "Das Tool „{{toolName}}“ gibt es nicht. Der Name beginnt mit dem registrierten Tool „{{suggestedTool}}“, dahinter hängt überzähliger Text. Ruf „{{suggestedTool}}“ auf.",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} hat keines seiner Argumente erhalten. Unbekannt: {{unknownKeys}}. Erwartet: {{expectedKeys}}.",
      dropped:
        "{{error}} Unbekannte Argumente wurden verworfen: {{unknownKeys}}. Erwartet: {{expectedKeys}}.",
    },
  },
};
