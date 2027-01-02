import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Endpunkt auswählen...",
    searchEndpoints: "Endpunkte suchen...",
    value: "{{value}}",
  },
  unreadValue: "Das Tool nimmt diesen Wert nicht an.",
  uncheckedValue:
    "Dieses Tool läuft auf einer anderen Instanz. Nur sie kann sagen, ob sie diesen Wert annimmt.",
  errors: {
    rawResponseOnly:
      "{{toolName}} antwortet mit einem Datenstrom oder einer Datei und läuft nicht als Werkzeugaufruf. Senden Sie die Anfrage an {{path}}.",
    toolCatalogMiss:
      "Das Tool „{{toolName}}“ wurde nicht gefunden. Suche mit {{toolHelp}} den registrierten Tool-Namen und versuche es erneut.",
    toolCatalogMissWithTools:
      "Ein Tool namens „{{toolName}}“ gibt es nicht. Verfügbar sind: {{tools}}. Weitere findest du mit {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery:
      "Ein Tool namens „{{toolName}}“ gibt es nicht.",
    toolCatalogMissWithAvailableTools:
      "Ein Tool namens „{{toolName}}“ gibt es nicht. Verfügbar sind: {{tools}}.",
    toolCatalogMissWithArguments:
      "Gib in toolName nur den exakten registrierten Namen an. Übergib die Argumente als JSON-Objekt in input. Mit {{toolHelp}} findest du bei Bedarf den Namen und die Felder.",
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
