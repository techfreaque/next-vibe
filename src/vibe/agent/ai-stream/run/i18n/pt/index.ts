// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pt";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Selecionar endpoint...",
    searchEndpoints: "Buscar endpoints...",
    value: "{{value}}",
    selectEndpointHint:
      "Selecione um endpoint para configurar seus parâmetros.",
    resolvingEndpoint: "Localizando endpoint...",
    preCallsDescription:
      "Essas ferramentas rodam antes do prompt. Os resultados entram no contexto.",
    addPreCall: "Adicionar chamada prévia",
    preCalls: "Chamadas prévias",
    instructions: "Instruções",
    instructionsTooltip: "Substitui as instruções do sistema",
    preCallsTooltip: "Chamadas de ferramentas que rodam antes do prompt",
    more: "Mais",
    moreTooltip: "Opções avançadas",
    emptyState: {
      title: "Escolha uma habilidade ou um favorito",
      description:
        "Use o seletor abaixo para escolher uma habilidade ou carregar um favorito salvo. O modelo é escolhido automaticamente.",
    },
    noResponse: "Sem resposta",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "habilidade ",
      promptHint: "Enter: enviar  ·  Esc: sair  ·  Tab: mudar de campo",
      promptPlaceholder: "Digite seu prompt...",
      skillLabel: "habilidade: {{skill}}",
    },
  },
  models: { names: modelTranslations.names },
};
