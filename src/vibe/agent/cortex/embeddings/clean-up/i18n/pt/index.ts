import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Limpar entradas de pesquisa",
    titleShort: "Limpar",
    description:
      "Conta ou remove as entradas de pesquisa do Cortex cujo chat, arquivo, skill ou tarefa já não existe.",
    status: { loading: "Em andamento...", done: "Concluído" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Só contar",
        description:
          "Mostra o que seria removido sem mudar nada. Desative para remover.",
      },
    },
    submitButton: { label: "Iniciar", loadingText: "Em andamento..." },
    response: {
      done: "Removidas",
      counted: "Contadas, nada foi removido",
      chats: "Chats excluídos",
      uploads: "Arquivos excluídos",
      results: "Mensagens de pesquisa e geração excluídas",
      skills: "Skills excluídas",
      tasks: "Tarefas excluídas",
      renamed: "Passadas para o nome atual do chat",
      earlierNames: "Duplicadas com um nome anterior",
      unsure: "Mantidas: incertas ou ainda necessárias",
    },
    errors: {
      validation: {
        title: "Entrada inválida",
        description: "Solicitação inválida",
      },
      network: {
        title: "Offline",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Você precisa entrar",
        description: "Entre primeiro",
      },
      forbidden: {
        title: "Só para administradores",
        description: "Requer acesso de administrador",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha no serviço de embeddings",
      },
      unknown: {
        title: "Erro",
        description: "Algo deu errado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: {
        title: "Já em execução",
        description: "Já há uma limpeza em andamento",
      },
    },
    success: {
      title: "Concluído",
      description:
        "Conta ou remove as entradas de pesquisa do Cortex cujo chat, arquivo, skill ou tarefa já não existe.",
    },
  },
};
