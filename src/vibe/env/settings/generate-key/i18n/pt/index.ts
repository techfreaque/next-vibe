import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  get: {
    title: "Gerar chave secreta",
    titleShort: "Gerar chave",
    description:
      "Gere uma chave aleatória de 64 caracteres hexadecimais com segurança criptográfica",
    tags: {
      generateKey: "Gerar chave",
    },
    response: {
      key: {
        title: "Chave gerada",
      },
    },
    success: {
      title: "Chave gerada",
      description: "A chave segura está pronta",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso se autenticar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "É preciso ter acesso de administrador",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontrado",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao gerar a chave",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
  },
};
