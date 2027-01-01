import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "O que a última revisão da memória fez",
    titleShort: "Última revisão da memória",
    description:
      "O que a IA leu e mudou nas suas memórias da última vez. Dá para desfazer tudo.",
    tags: { cortex: "Cortex" },
    status: { loading: "Carregando...", done: "Carregado" },
    response: { last: { content: "Última execução" } },
    none: "Nenhuma revisão da memória leu algo ainda.",
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      forbidden: {
        title: "Proibido",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Não foi possível carregar a última revisão da memória.",
      },
      conflict: {
        title: "Conflito",
        description: "Não foi possível carregar a última revisão da memória.",
      },
    },
    success: {
      title: "Carregado",
      description:
        "O que a IA leu e mudou nas suas memórias da última vez. Dá para desfazer tudo.",
    },
  },
  post: {
    title: "Organizar as memórias",
    titleShort: "Revisão da memória",
    description:
      "Lê o que há de novo nos chats e arquivos da pessoa e atualiza as memórias dela. Roda como tarefa agendada.",
    favoriteId: "Favorito com o modelo",
    subFolderId: "Pasta para os chats da revisão",
    text: "O que ela contou",
    creditCost: "Créditos gastos",
    memoryRun: "O que leu e mudou",
    failed: "A revisão da memória não chegou ao fim.",
    taskOnly:
      "Uma revisão da memória só começa pela tarefa dela: no horário marcado ou quando você mesmo executa a tarefa.",
    done: "Revisão da memória concluída",
  },
};
