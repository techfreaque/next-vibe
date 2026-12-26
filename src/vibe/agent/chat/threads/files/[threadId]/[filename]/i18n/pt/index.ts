import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    files: "Arquivos",
  },
  get: {
    title: "Obter arquivo",
    titleShort: "Arquivo da conversa",
    description: "Recupera um arquivo enviado",
    success: {
      title: "Arquivo recuperado",
      description: "Arquivo recuperado com sucesso",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos na solicitação do arquivo",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível recuperar o arquivo por erro de rede",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária para acessar este arquivo",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este arquivo",
      },
      notFound: {
        title: "Arquivo não encontrado",
        description:
          "O arquivo solicitado não foi encontrado ou o acesso foi negado",
      },
      linkExpired: {
        title: "Este link expirou",
        description:
          "Os links de arquivos valem por algumas horas. Abra o arquivo de novo pela conversa em que ele está.",
      },
      server: {
        title: "Erro no servidor",
        description:
          "Não foi possível recuperar o arquivo por erro no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
  },
  errors: {
    fileNotFound: "Arquivo não encontrado ou acesso negado",
  },
};
