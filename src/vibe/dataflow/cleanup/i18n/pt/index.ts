import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  cleanup: {
    name: "Limpeza do Vibe Sense",
    description: "Exclui pontos de dados antigos e expira o cache de snapshots",
  },
  graphRunner: {
    name: "Executor de grafos do Vibe Sense",
    description:
      "Executa todos os grafos de pipeline cujo horário agendado no cron já chegou",
  },
  post: {
    title: "Limpeza do Vibe Sense",
    titleShort: "Limpar dados",
    description:
      "Exclua os pontos de dados que passaram do prazo de retenção e expire os snapshots",
    response: {
      nodesProcessed: "Nós processados",
      totalDeleted: "Linhas excluídas",
      snapshotsDeleted: "Snapshots excluídos",
      graphsChecked: "Grafos verificados",
      graphsExecuted: "Grafos executados",
    },
    success: {
      title: "Limpeza concluída",
      description: "Limpeza conforme a política de retenção concluída",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa de acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível concluir a limpeza",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Dados inválidos",
        description: "Solicitação inválida",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      conflict: { title: "Conflito", description: "Conflito" },
      network: {
        title: "Erro de rede",
        description: "A solicitação falhou por um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
