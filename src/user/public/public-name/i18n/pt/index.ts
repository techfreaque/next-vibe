import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Verificar um nome público",
  titleShort: "Nome público",
  description:
    "Veja se um nome público está livre. Se já estiver em uso, você recebe nomes livres parecidos.",
  tag: "conta",
  fields: {
    name: {
      label: "Nome público",
      description: "O nome que as outras pessoas vão ver.",
      placeholder: "ex.: alex_dev",
    },
    taken: "Em uso",
    suggestions: "Nomes livres",
  },
  notice: {
    taken: "Este nome já está em uso. Escolha um livre ou digite outro.",
    takenNumbered:
      "Este nome já está em uso. Escolha um livre ou colocamos um número no seu.",
    takenOnSave: "Este nome público já está em uso. Escolha outro.",
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Entre para continuar",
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
      description: "Você não tem permissão para acessar este recurso",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: {
      title: "Conflito",
      description: "Houve um conflito de dados",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "As alterações não foram salvas",
    },
  },
  success: {
    title: "Verificado",
    description: "O nome foi verificado",
  },
};
