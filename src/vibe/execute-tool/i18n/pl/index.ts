import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Wybierz endpoint...",
    searchEndpoints: "Szukaj endpointów...",
    value: "{{value}}",
  },
  unreadValue: "Narzędzie nie przyjmuje tej wartości.",
  uncheckedValue:
    "To narzędzie działa na innej instancji. Tylko ona wie, czy przyjmie tę wartość.",
  errors: {
    rawResponseOnly:
      "{{toolName}} odpowiada strumieniem lub plikiem i nie działa jako wywołanie narzędzia. Wyślij żądanie na {{path}}.",
    toolCatalogMiss:
      "Nie znaleziono narzędzia „{{toolName}}”. Użyj {{toolHelp}}, aby znaleźć zarejestrowaną nazwę narzędzia, i spróbuj ponownie.",
    toolCatalogMissWithTools:
      "Nie ma narzędzia o nazwie „{{toolName}}”. Możesz użyć: {{tools}}. Innych poszukaj przez {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery:
      "Nie ma narzędzia o nazwie „{{toolName}}”.",
    toolCatalogMissWithAvailableTools:
      "Nie ma narzędzia o nazwie „{{toolName}}”. Możesz użyć: {{tools}}.",
    toolCatalogMissWithArguments:
      "W polu toolName podaj wyłącznie dokładną zarejestrowaną nazwę. Argumenty przekaż jako obiekt JSON w polu input. W razie potrzeby sprawdź nazwę i pola za pomocą {{toolHelp}}.",
    toolCatalogMissReadAlias:
      "Narzędzie „{{toolName}}” nie istnieje. Zarejestrowane narzędzie do odczytu to „{{suggestedTool}}”.",
    toolCatalogMissGluedAlias:
      "Narzędzie „{{toolName}}” nie istnieje. Nazwa zaczyna się od zarejestrowanego narzędzia „{{suggestedTool}}”, a dalej jest zbędny tekst. Wywołaj „{{suggestedTool}}”.",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} nie dostał żadnego ze swoich argumentów. Nieznane: {{unknownKeys}}. Oczekiwane: {{expectedKeys}}.",
      dropped:
        "{{error}} Nieznane argumenty zostały pominięte: {{unknownKeys}}. Oczekiwane: {{expectedKeys}}.",
    },
  },
};
