import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Selecionar endpoint...",
    searchEndpoints: "Buscar endpoints...",
    value: "{{value}}",
  },
  errors: {
    toolCatalogMiss: "A ferramenta “{{toolName}}” não foi encontrada. Use {{toolHelp}} para encontrar o nome cadastrado da ferramenta e tente novamente.",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} não recebeu nenhum dos argumentos esperados. Desconhecidos: {{unknownKeys}}. Esperados: {{expectedKeys}}.",
      dropped:
        "{{error}} Argumentos desconhecidos ignorados: {{unknownKeys}}. Esperados: {{expectedKeys}}.",
    },
  },
};
