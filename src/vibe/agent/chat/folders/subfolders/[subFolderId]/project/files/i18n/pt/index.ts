import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },
  post: {
    title: "Adicionar arquivo de referência",
    titleShort: "Adicionar arquivo",
    description:
      "Adicione um documento que a IA possa consultar em todas as conversas desta pasta",
    container: {
      title: "Adicionar arquivo de referência",
      description:
        "O Cortex guarda o documento. A IA o consulta com cortex-read e cortex-search.",
    },
    id: { label: "ID da pasta", description: "Pasta que receberá o arquivo" },
    name: {
      label: "Nome do arquivo",
      description:
        "Use um nome curto. Se o nome estiver sem .md, o sistema acrescenta a extensão.",
      placeholder: "launch-brief",
    },
    content: {
      label: "Conteúdo",
      description: "Cole o texto do documento, de preferência em Markdown",
    },
    response: { fileId: "ID do arquivo", path: "Caminho no Cortex" },
    backButton: { label: "Voltar" },
    submitButton: { label: "Adicionar arquivo", loadingText: "Adicionando..." },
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
