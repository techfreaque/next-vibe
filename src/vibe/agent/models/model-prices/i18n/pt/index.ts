import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",

  get: {
    title: "Atualizar preços de todos os modelos",
    titleShort: "Atualizar preços",
    description:
      "Consulte os preços atuais dos provedores e veja as mudanças sugeridas para o catálogo. Para aplicá-las, use --write na CLI local.",
    form: {
      title: "Atualização de preços dos modelos",
      write: "Gravar alterações nos arquivos-fonte",
    },
    response: {
      diff: "Diferenças no código-fonte",
      summary: {
        status: "Status",
        notConfigured:
          "Não houve comparação de preços. Faltam as chaves de API dos provedores.",
        title: "Resumo da atualização",
        totalProviders: "Provedores consultados",
        totalModels: "Total de modelos",
        modelsUpdated: "Alterações sugeridas",
        fileUpdated: "Arquivo atualizado",
      },
      updates: {
        title: "Modelos atualizados",
        model: {
          modelId: "ID do modelo",
          name: "Nome do modelo",
          provider: "Provedor",
          field: "Campo de preço",
          value: "Novo valor",
          source: "Origem do preço",
        },
      },
      failures: {
        title: "Falhas na consulta de preços",
        model: {
          modelId: "ID do modelo",
          provider: "Provedor",
          reason: "Motivo",
        },
      },
      providerResults: {
        title: "Resultados por provedor",
        model: {
          provider: "Provedor",
          modelsFound: "Modelos encontrados",
          modelsUpdated: "Atualizados",
          error: "Erro",
        },
      },
    },
    errors: {
      server: {
        title: "Erro no servidor",
        description: "Não foi possível atualizar os preços dos modelos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar as APIs de preços",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
        // `title` doubles as the generic errorTypes label - detail lives here so
        // no raw placeholder leaks into those labels.
        detail: "Erro desconhecido: {{error}}",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Você não tem autorização para fazer isso",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso a este recurso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito ao processar a solicitação",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
    },
    success: {
      title: "Sucesso",
      description:
        "Preços consultados nos provedores e comparados com o catálogo.",
    },
  },
  tags: {
    models: "Modelos",
  },
  updateAllModelPrices: {
    name: "Atualizar preços de todos os modelos",
    description:
      "Mostra as diferenças no código-fonte com base nos preços atuais dos provedores.",
  },
};
