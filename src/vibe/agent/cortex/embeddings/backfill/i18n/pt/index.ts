import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    action: {
      status: "Ver",
      count: "Contar",
      fill: "Adicionar",
      stop: "Parar",
    },
  },
  post: {
    title: "Completar a busca",
    titleShort: "Completar busca",
    description:
      "Encontra chats, arquivos, buscas e skills que a busca do Cortex ainda não conhece, informa o custo e os adiciona.",
    status: { loading: "Em andamento...", done: "Concluído" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Conte primeiro. Cerca de 100 itens por minuto são adicionados em segundo plano; acompanhe por aqui. Se parar, continua de onde estava.",
    },
    fields: {
      action: {
        label: "O que fazer",
        description:
          "Ver a última execução, contar o que falta, adicionar ou parar.",
      },
      maxCostUsd: {
        label: "Limite de custo em USD",
        description:
          "A execução para antes de gastar mais. O que ela já gastou também conta.",
      },
      force: {
        label: "Refazer tudo",
        description:
          "Apaga antes todos os vetores de busca e calcula de novo. Só depois de trocar o modelo de embedding.",
      },
    },
    submitButton: { label: "Iniciar", loadingText: "Em andamento..." },
    state: {
      none: "Nenhuma execução ainda",
      running: "Em andamento",
      done: "Concluído",
      stopped: "Parado. Inicie de novo para continuar.",
      costLimit: "Parado no limite de custo. Aumente o limite para continuar.",
    },
    response: {
      state: "Concluído",
      filled: "Adicionado à busca",
      counted: "Contado, nada mudou",
      accounts: "Contas lidas",
      accountsTotal: "Contas lidas",
      chats: "Chats",
      uploads: "Arquivos enviados",
      searches: "Buscas na web",
      gens: "Mídia gerada",
      skills: "Skills",
      tasks: "Tarefas",
      vectors: "Itens sem vetor",
      copiedText: "Itens com texto copiado",
      failed: "Falhas",
      costUsd: "Gasto",
      estimatedUsd: "Custo estimado",
      limitUsd: "Limite",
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
        description: "Já há uma geração de embeddings em andamento",
      },
    },
    success: { title: "Concluído", description: "Concluído" },
  },
};
