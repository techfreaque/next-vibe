import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",

  enums: {
    level: {
      error: "Erro",
      warn: "Aviso",
    },
  },

  post: {
    title: "Registrar erro do cliente",
    titleShort: "Registrar erro",
    description: "Salva um erro ou aviso do navegador no log de erros.",
    tags: {
      monitoring: "Monitoramento",
    },
    fields: {
      level: {
        label: "Nível",
        description: "Nível do log: error ou warn",
      },
      message: {
        label: "Mensagem",
        description: "Mensagem de erro",
        placeholder: "Algo deu errado",
      },
      metadata: {
        label: "Metadados",
        description: "Contexto estruturado adicional",
      },
    },
    response: {
      ok: {
        title: "Aceito",
      },
    },
    success: {
      title: "Registrado",
      description: "Erro do cliente persistido",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao salvar o log de erro",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        titleChanges: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
  },
};
