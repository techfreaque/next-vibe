import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Gerar embeddings pendentes",
    titleShort: "Gerar embeddings",
    description:
      "Gere embeddings para todos os nós do Cortex que ainda não têm.",
    status: {
      loading: "Gerando embeddings...",
      done: "Concluído",
    },
    tags: {
      cortex: "Cortex",
    },
    widget: {
      hint: "Gere embeddings para os nós do Cortex que ainda não têm. O processamento pode demorar.",
    },
    fields: {
      force: {
        label: "Forçar nova geração",
        description:
          "Exclua os embeddings existentes e gere todos do zero, só com o conteúdo. Use quando o formato dos embeddings mudar.",
      },
    },
    submitButton: {
      label: "Iniciar geração",
      loadingText: "Processando...",
    },
    response: {
      materialized: { text: "Materializados" },
      processed: { text: "Com embeddings" },
      failed: { text: "Com falha" },
      skipped: { text: "Ignorados" },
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
    success: {
      title: "Geração concluída",
      description: "Todos os embeddings foram processados",
    },
  },
};
