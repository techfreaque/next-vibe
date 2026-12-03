import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  passwordStrength: {
    label: "Força da senha",
    weak: "Fraca",
    fair: "Razoável",
    good: "Boa",
    strong: "Forte",
    requirement: {
      minLength: {
        icon: "✗",
        text: "Pelo menos 8 caracteres",
      },
      uppercase: {
        icon: "✗",
        text: "Pelo menos uma letra maiúscula",
      },
      lowercase: {
        icon: "✗",
        text: "Pelo menos uma letra minúscula",
      },
      number: {
        icon: "✗",
        text: "Pelo menos um número",
      },
      special: {
        icon: "!",
        text: "Caractere especial (opcional, aumenta a força)",
      },
    },
  },
  post: {
    title: "_components",
    description: "Endpoint _components",
    form: {
      title: "Configuração de _components",
      description: "Configure os parâmetros de _components",
    },
    response: {
      title: "Resposta",
      description: "Dados de resposta de _components",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso proibido",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída com sucesso",
    },
  },
};
