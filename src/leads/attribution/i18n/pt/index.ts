import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Leads",
  tag: "Vinculação por IP",
  task: {
    description:
      "Identifica leads anônimos com o mesmo endereço IP e os vincula à mesma pessoa",
  },
  post: {
    title: "Vinculação por IP",
    titleShort: "Vincular por IP",
    description: "Vincule os leads anônimos que têm o mesmo endereço IP",
    container: {
      title: "Vinculação por IP",
      description:
        "Encontra e vincula leads anônimos com o mesmo IP criados dentro do intervalo definido",
    },
    fields: {
      dryRun: {
        label: "Simulação",
        description: "Execute sem alterar os dados",
      },
      windowDays: {
        label: "Intervalo (dias)",
        description:
          "Vincula apenas leads criados com até esse número de dias de diferença",
      },
    },
    response: {
      pairsFound: "Pares encontrados",
      pairsLinked: "Pares vinculados",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso se autenticar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao vincular leads por IP",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
    },
    success: {
      title: "Vinculação por IP concluída",
      description: "Leads com o mesmo IP vinculados",
    },
  },
};
