import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },
  delete: {
    title: "Remover arquivo de referência",
    titleShort: "Remover arquivo",
    description: "Remova um arquivo de referência do projeto desta pasta",
    container: {
      title: "Remover arquivo de referência",
      description: "A IA perderá o acesso ao arquivo nesta pasta.",
    },
    id: {
      label: "ID da pasta",
      description: "Pasta à qual o arquivo pertence",
    },
    fileId: {
      label: "ID do arquivo",
      description: "Arquivo que você quer remover",
    },
    response: { removedPath: "Removido" },
    backButton: { label: "Voltar" },
    submitButton: { label: "Remover arquivo", loadingText: "Removendo..." },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para editar este projeto",
      },
      notFound: {
        title: "Não encontrado",
        description: "Pasta ou arquivo não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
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
        description: "O projeto foi alterado em outro local",
      },
      notSupported: {
        title: "Sem suporte",
        description:
          "Os projetos funcionam apenas em pastas privadas e compartilhadas",
      },
    },
    success: {
      title: "Salvo",
      description: "Concluído",
    },
  },
};
