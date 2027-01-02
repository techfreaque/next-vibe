import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Selecionar endpoint...",
    searchEndpoints: "Buscar endpoints...",
    value: "{{value}}",
  },
  unreadValue: "A ferramenta não aceita este valor.",
  uncheckedValue:
    "Esta ferramenta roda em outra instância. Só ela pode dizer se aceita este valor.",
  errors: {
    rawResponseOnly:
      "{{toolName}} responde com um fluxo ou um arquivo e não funciona como chamada de ferramenta. Envie a solicitação para {{path}}.",
    toolCatalogMiss:
      "A ferramenta “{{toolName}}” não foi encontrada. Use {{toolHelp}} para encontrar o nome cadastrado da ferramenta e tente novamente.",
    toolCatalogMissWithTools:
      "Não existe ferramenta chamada “{{toolName}}”. Você pode usar: {{tools}}. Procure outras com {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery:
      "Não existe ferramenta chamada “{{toolName}}”.",
    toolCatalogMissWithAvailableTools:
      "Não existe ferramenta chamada “{{toolName}}”. Você pode usar: {{tools}}.",
    toolCatalogMissWithArguments:
      "Em toolName, informe apenas o nome registrado exato. Envie os argumentos como um objeto JSON em input. Use {{toolHelp}} para consultar o nome e os campos, se precisar.",
    toolCatalogMissReadAlias:
      "A ferramenta “{{toolName}}” não existe. A ferramenta de leitura cadastrada é “{{suggestedTool}}”.",
    toolCatalogMissGluedAlias:
      "A ferramenta “{{toolName}}” não existe. O nome começa com a ferramenta cadastrada “{{suggestedTool}}” e tem texto a mais no fim. Chame “{{suggestedTool}}”.",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} não recebeu nenhum dos argumentos esperados. Desconhecidos: {{unknownKeys}}. Esperados: {{expectedKeys}}.",
      dropped:
        "{{error}} Argumentos desconhecidos ignorados: {{unknownKeys}}. Esperados: {{expectedKeys}}.",
    },
  },
};
