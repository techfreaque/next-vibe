import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informações",
  enums: {
    provider: {
      AUTO: "Automático (recomendado)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Pesquisar na web",
    titleShort: "Busca na web",
    dynamicTitle: "Busca: {{query}}",
    description:
      "Busque informações atuais, notícias, fatos ou acontecimentos recentes na internet. Veja as sugestões de buscadores no parâmetro provider. Deixe-o em branco para usar o modo automático, que troca de buscador em caso de falha. Em perguntas controversas ou politicamente sensíveis, defina diverse como true para combinar dois índices independentes (Brave e Mojeek).",
    form: {
      title: "Busca na web",
      description: "Pesquise na web com seu buscador preferido",
    },
    submitButton: {
      label: "Buscar",
      loadingText: "Buscando...",
    },
    backButton: {
      label: "Voltar",
    },
    fields: {
      query: {
        title: "Termo de busca",
        description:
          "Escreva uma busca clara e específica. Use palavras-chave em vez de perguntas.",
        placeholder: "Digite o que você quer buscar...",
      },
      provider: {
        title: "Buscador",
        description:
          "Escolha um buscador quando a pergunta pedir. Deixe em branco para usar o modo automático. Brave tem cobertura ampla e atualizada, ideal para notícias, acontecimentos recentes e grandes veículos. Mojeek usa um índice britânico totalmente independente, sem personalização e com menos spam de SEO. É indicado para fontes de nicho ou opiniões divergentes. Yep usa o amplo índice independente da Ahrefs e encontra bem sites, produtos e temas muito específicos. Kagi traz uma resposta rápida e resumida. A preferência salva pelo usuário tem prioridade.",
        options: {
          auto: "Automático (recomendado)",
          brave: "Brave Search",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Fontes variadas",
        description:
          "Consulte dois índices independentes em paralelo (Brave e Mojeek, com Yep como reserva) e reúna os resultados sem duplicatas. Use em perguntas controversas ou politicamente sensíveis. Conta como uma busca por buscador.",
      },
      maxResults: {
        title: "Máximo de resultados",
        description:
          "Quantidade de resultados a retornar (1-10). Não se aplica ao Kagi.",
      },
      includeNews: {
        title: "Incluir notícias",
        description:
          "Inclui notícias sobre acontecimentos recentes. Só no Brave.",
      },
      freshness: {
        title: "Período",
        description: "Filtre os resultados pela data. Não se aplica ao Kagi.",
        options: {
          day: "Últimas 24 horas",
          week: "Última semana",
          month: "Último mês",
          year: "Último ano",
        },
      },
    },
    response: {
      provider: {
        title: "Buscador",
        description: "Buscador que fez a pesquisa",
      },
      output: {
        title: "Resposta da IA",
        description: "Resumo gerado por IA (só no Kagi)",
        merged: "Resultados reunidos de {{engines}}.",
        notWaitedFor:
          "{{engines}} ainda não respondeu, por isso faltam aqui os seus resultados.",
      },
      results: {
        title: "Resultados",
        description: "Resultados da busca na web",
        result: "Resultado",
        item: {
          title: "Resultado da busca",
          description: "Um resultado da busca",
          url: "URL",
          snippet: "Trecho",
          age: "Tempo desde a publicação",
          source: "Fonte",
        },
      },
    },
    widget: {
      aiDefaultLabel: "Padrão da IA:",
      switchTo: "Trocar para",
      separatorDot: "·",
      via: "via {{provider}}",
      braveBanner: "Sua IA usa outro buscador",
      kagiBanner: "Sua IA usa outro buscador",
      useBrave: "Usar Brave",
      mojeekBanner: "Sua IA usa outro buscador",
      yepBanner: "Sua IA usa outro buscador",
      useMojeek: "Usar Mojeek",
      useYep: "Usar Yep",
      useKagi: "Usar Kagi",
    },
    errors: {
      queryEmpty: {
        title: "Informe o termo de busca",
        description: "Digite o que você quer buscar",
      },
      queryTooLong: {
        title:
          "A consulta de busca é longa demais (máximo de {{maxLength}} caracteres)",
        description: "O termo de busca deve ter no máximo 400 caracteres",
      },
      noProvider: {
        title: "Nenhum buscador disponível",
        description:
          "Nenhuma chave de API de busca configurada. Configure Brave Search ou Kagi no arquivo .env.",
      },
      noProviderAdmin: {
        title:
          "Nenhum buscador configurado. Adicione BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY ou KAGI_API_KEY ao arquivo .env.",
        description:
          "Brave Search: https://api.search.brave.com/app/keys | Kagi: https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "A busca na web está indisponível no momento.",
        description: "O administrador ainda precisa configurar um buscador.",
      },
      providerUnavailable: {
        title: "Buscador indisponível",
        description:
          "O buscador escolhido ainda precisa de configuração. Escolha outro ou use o modo automático.",
      },
      timeout: {
        title: "A busca excedeu o tempo limite",
        description: "A busca demorou mais do que o permitido",
      },
      searchFailed: {
        title: "Falha na busca",
        description: "Ocorreu um erro durante a busca",
      },
      validation: {
        title: "Busca inválida",
        description: "Confira os parâmetros da busca e tente de novo",
      },
      internal: {
        title: "Algo deu errado",
        description: "Não foi possível concluir a busca. Tente de novo",
      },
    },
    success: {
      title: "Busca concluída",
      description: "Busca na web concluída",
    },
  },
  tags: {
    search: "Busca",
    web: "Web",
    internet: "Internet",
  },
};
